import Foundation

enum FolderError: LocalizedError {
    case message(String)
    var errorDescription: String? { if case let .message(text) = self { return text }; return nil }
}

final class FolderStore {
    private let defaults = UserDefaults.standard
    private let manager = FileManager.default
    private let limit = 8 * 1024 * 1024
    private func normalized(_ text: String) -> String {
        text.lowercased().replacingOccurrences(of: "[_-]+", with: " ", options: .regularExpression).replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression).trimmingCharacters(in: .whitespacesAndNewlines)
    }
    func remember(url: URL, writable: Bool) throws -> [String: Any] {
        guard url.startAccessingSecurityScopedResource() else { throw FolderError.message("This folder did not grant access. Choose it again.") }
        defer { url.stopAccessingSecurityScopedResource() }
        let values = try url.resourceValues(forKeys: [.isDirectoryKey, .isWritableKey, .isReadableKey])
        guard values.isDirectory == true, values.isReadable == true, !writable || values.isWritable == true else { throw FolderError.message("This folder does not grant the required access.") }
        let id = UUID().uuidString
        let bookmark = try url.bookmarkData(options: .minimalBookmark, includingResourceValuesForKeys: nil, relativeTo: nil)
        defaults.set(bookmark, forKey: "frogger.folder." + id)
        return ["id": id, "name": url.lastPathComponent, "native": true, "device": true]
    }
    private func access<T>(_ id: String, writing: Bool = false, operation: @escaping (URL) throws -> T) throws -> T {
        guard UUID(uuidString: id) != nil, let data = defaults.data(forKey: "frogger.folder." + id) else { throw FolderError.message("Choose the device folder again.") }
        var stale = false
        let url = try URL(resolvingBookmarkData: data, options: [], relativeTo: nil, bookmarkDataIsStale: &stale)
        guard url.startAccessingSecurityScopedResource() else { throw FolderError.message("Device folder access expired. Choose it again.") }
        defer { url.stopAccessingSecurityScopedResource() }
        if stale { defaults.set(try url.bookmarkData(options: .minimalBookmark, includingResourceValuesForKeys: nil, relativeTo: nil), forKey: "frogger.folder." + id) }
        var result: Result<T, Error>?
        var coordinationError: NSError?
        let coordinated: (URL) -> Void = { coordinatedURL in
            result = Result { try operation(coordinatedURL.resolvingSymlinksInPath()) }
        }
        let coordinator = NSFileCoordinator(filePresenter: nil)
        if writing { coordinator.coordinate(writingItemAt: url, options: .forMerging, error: &coordinationError, byAccessor: coordinated) }
        else { coordinator.coordinate(readingItemAt: url, options: [], error: &coordinationError, byAccessor: coordinated) }
        if let error = coordinationError { throw error }
        guard let result else { throw FolderError.message("Cannot access the selected folder.") }
        return try result.get()
    }
    private func inside(_ child: URL, root: URL) throws {
        let path = child.resolvingSymlinksInPath().path
        guard path == root.path || path.hasPrefix(root.path + "/") else { throw FolderError.message("Output cannot leave the selected folder.") }
    }
    private func pathParts(_ path: String) throws -> [String] {
        let parts = path.components(separatedBy: "/")
        guard parts.count == 2, parts.allSatisfy({ !$0.isEmpty && $0 != "." && $0 != ".." && !$0.contains("\\") && !$0.contains("\0") && $0.count <= 240 }) else { throw FolderError.message("Invalid output path.") }
        return parts
    }
    func readFiles(id: String) throws -> [String: Any] {
        try access(id) { [self] root in
            var files: [[String: Any]] = [], total = 0
            guard let iterator = manager.enumerator(at: root, includingPropertiesForKeys: [.isDirectoryKey, .isSymbolicLinkKey, .fileSizeKey], options: [.skipsHiddenFiles]) else { throw FolderError.message("Cannot read device folder.") }
            for case let url as URL in iterator {
                let values = try url.resourceValues(forKeys: [.isDirectoryKey, .isSymbolicLinkKey, .fileSizeKey])
                if values.isSymbolicLink == true { iterator.skipDescendants(); continue }
                if values.isDirectory == true { if normalized(url.lastPathComponent) == "no bg" { iterator.skipDescendants() }; continue }
                guard ["png", "jpg", "jpeg", "webp"].contains(url.pathExtension.lowercased()) else { continue }
                let stem = normalized(url.deletingPathExtension().lastPathComponent)
                if stem == "nobg" || stem == "no bg" || stem.hasSuffix(" nobg") || stem.hasSuffix(" no bg") { continue }
                guard files.count < 20, total + (values.fileSize ?? 0) <= limit else { throw FolderError.message("Choose at most 20 images totaling at most 8 MiB.") }
                try inside(url, root: root)
                let bytes = try Data(contentsOf: url)
                total += bytes.count
                guard total <= limit else { throw FolderError.message("Images must total at most 8 MiB.") }
                files.append(["name": url.lastPathComponent, "data": bytes.base64EncodedString()])
            }
            guard !files.isEmpty else { throw FolderError.message("This folder contains no supported images.") }
            return ["files": files]
        }
    }
    func writeFiles(id: String, files: [[String: Any]]) throws -> [String: Any] {
        try access(id, writing: true) { [self] root in
            guard files.count <= 20 else { throw FolderError.message("At most 20 outputs are allowed.") }
            var total = 0
            for file in files {
                guard let path = file["path"] as? String, let encoded = file["data"] as? String, let data = Data(base64Encoded: encoded) else { throw FolderError.message("Invalid output image.") }
                _ = try pathParts(path); total += data.count
                guard total <= limit else { throw FolderError.message("Outputs must total at most 8 MiB.") }
            }
            var folders: [String: URL] = [:]
            for child in try manager.contentsOfDirectory(at: root, includingPropertiesForKeys: [.isDirectoryKey, .isSymbolicLinkKey], options: [.skipsHiddenFiles]) {
                let values = try child.resourceValues(forKeys: [.isDirectoryKey, .isSymbolicLinkKey])
                if values.isDirectory == true {
                    guard values.isSymbolicLink != true else { continue }
                    let key = normalized(child.lastPathComponent)
                    guard folders[key] == nil else { throw FolderError.message("Multiple matching destination folders: " + child.lastPathComponent) }
                    folders[key] = child
                }
            }
            let initial = folders
            let ordered = files.enumerated().sorted { left, right in
                let a = normalized((left.element["path"] as! String).components(separatedBy: "/")[0])
                let b = normalized((right.element["path"] as! String).components(separatedBy: "/")[0])
                let priorityA = initial[a] == nil ? 1 : 0, priorityB = initial[b] == nil ? 1 : 0
                return priorityA == priorityB ? left.offset < right.offset : priorityA < priorityB
            }
            var successes: [[String: Any]] = [], errors: [[String: Any]] = []
            for entry in ordered {
                let file = entry.element, path = file["path"] as! String
                do {
                    let parts = try pathParts(path), key = normalized(parts[0]), bytes = Data(base64Encoded: file["data"] as! String)!
                    let folder: URL
                    if let known = folders[key] { folder = known }
                    else {
                        folder = root.appendingPathComponent(parts[0], isDirectory: true)
                        try inside(folder, root: root)
                        try manager.createDirectory(at: folder, withIntermediateDirectories: false)
                        folders[key] = folder
                    }
                    try inside(folder, root: root)
                    var counter = 1, output: URL
                    while true {
                        let original = URL(fileURLWithPath: parts[1]), ext = original.pathExtension
                        let candidate = counter == 1 ? parts[1] : original.deletingPathExtension().lastPathComponent + "_\(counter)" + (ext.isEmpty ? "" : "." + ext)
                        output = folder.appendingPathComponent(candidate)
                        try inside(output, root: root)
                        if !manager.fileExists(atPath: output.path) {
                            let temporary = folder.appendingPathComponent(".frogger-" + UUID().uuidString + ".tmp")
                            do {
                                try bytes.write(to: temporary, options: .atomic)
                                guard try Data(contentsOf: temporary) == bytes else { throw FolderError.message("Saved image verification failed.") }
                                try manager.moveItem(at: temporary, to: output)
                            } catch { try? manager.removeItem(at: temporary); throw error }
                            break
                        }
                        let existing = try output.resourceValues(forKeys: [.isSymbolicLinkKey, .fileSizeKey])
                        if existing.isSymbolicLink != true, existing.fileSize == bytes.count {
                            let current = try Data(contentsOf: output)
                            if current == bytes { break }
                        }
                        counter += 1
                    }
                    successes.append(["path": folder.lastPathComponent + "/" + output.lastPathComponent])
                } catch { errors.append(["path": path, "error": error.localizedDescription]) }
            }
            return ["saved": successes.count, "successes": successes, "errors": errors]
        }
    }
}
