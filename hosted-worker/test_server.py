import base64
from io import BytesIO
import unittest
from zipfile import ZipFile
from PIL import Image
from server import DEFAULT_SORT_COLORS, run_sort


class SortTests(unittest.TestCase):
    def image(self, name):
        data = BytesIO()
        Image.new("RGB", (4, 4), "red").save(data, format="PNG")
        return {"name": name, "data": base64.b64encode(data.getvalue()).decode("ascii")}

    def test_default_palette(self):
        self.assertEqual(len(DEFAULT_SORT_COLORS), 155)
        for offset in range(0, len(DEFAULT_SORT_COLORS), 20):
            batch = DEFAULT_SORT_COLORS[offset:offset + 20]
            result = run_sort({"operation": "sort", "files": [
                self.image("art_" + color.replace(" ", "_") + ".png") for color in batch
            ]})
            self.assertEqual(result["sorted"], len(batch))
            with ZipFile(BytesIO(base64.b64decode(result["archive"]))) as archive:
                self.assertFalse(any(name.lower().endswith((".txt", ".json", ".log")) for name in archive.namelist()))
                for color in batch:
                    self.assertIn(color + "/art_" + color.replace(" ", "_") + ".png", archive.namelist())

    def test_spaces_underscores_and_moss_alias(self):
        names = {
            "Art Moss_green.png": "Deep Moss Green",
            "Art Moss Green.png": "Deep Moss Green",
            "Art Deep_Moss_Green.png": "Deep Moss Green",
            "Art Deep Moss Green.png": "Deep Moss Green",
            "Art Soft_Olive.png": "Soft Olive",
            "Art Soft Olive.png": "Soft Olive",
        }
        result = run_sort({"operation": "sort", "files": [self.image(name) for name in names]})
        self.assertEqual(result["sorted"], len(names))
        with ZipFile(BytesIO(base64.b64decode(result["archive"]))) as archive:
            for name, folder in names.items():
                self.assertIn(folder + "/" + name, archive.namelist())
        # An explicitly supplied Moss Green folder takes priority over its alias.
        result = run_sort({"operation": "sort", "folders": ["Moss Green", "Deep Moss Green"],
                           "files": [self.image("Art Moss_green.png")]})
        self.assertIn("Moss Green/Art Moss_green.png", result["entries"])

    def test_direct_drive_output_preserves_original_bytes(self):
        image = self.image("Art Soft_Olive.png")
        unmatched = self.image("Unknown.png")
        result = run_sort({"operation":"sort", "files":[image,unmatched], "output":"files"})
        self.assertNotIn("archive", result)
        outputs = {item["path"]: item["data"] for item in result["outputFiles"]}
        self.assertEqual(outputs["Soft Olive/Art Soft_Olive.png"], image["data"])
        self.assertEqual(outputs["Unsorted/Unknown.png"], unmatched["data"])
        self.assertEqual(result["sorted"], 1)
        self.assertEqual(result["unsorted"], 1)

    def test_sort_and_keep_unmatched(self):
        payload = {"operation": "sort", "folders": ["Red", "Blue"],
                   "files": [self.image("red-art.png"), self.image("unknown.png")]}
        result = run_sort(payload)
        with ZipFile(BytesIO(base64.b64decode(result["archive"]))) as archive:
            self.assertIn("Red/red-art.png", archive.namelist())
            self.assertIn("Unsorted/unknown.png", archive.namelist())
            with Image.open(BytesIO(archive.read("Red/red-art.png"))) as image:
                self.assertEqual(image.size, (4, 4))
        self.assertEqual(result["sorted"], 1)

    def test_multiword_variant_handles_and_longest_match(self):
        result = run_sort({"operation": "sort", "folders": ["Blue", "Navy Blue", "Olive Green"],
                           "files": [self.image("shirt_navy-blue.png"), self.image("olive_green-shirt.png")]})
        with ZipFile(BytesIO(base64.b64decode(result["archive"]))) as archive:
            self.assertIn("Navy Blue/shirt_navy-blue.png", archive.namelist())
            self.assertIn("Olive Green/olive_green-shirt.png", archive.namelist())
        self.assertEqual(result["sorted"], 2)

    def test_reject_paths_and_unsupported_operations(self):
        for name in ["../escape.png", "folder/file.png", "a\\b.png"]:
            with self.assertRaises(ValueError):
                run_sort({"operation": "sort", "folders": ["Red"], "files": [self.image(name)]})
        with self.assertRaises(ValueError):
            run_sort({"operation": "background_removal", "folders": ["Red"], "files": [self.image("red.png")]})


if __name__ == "__main__":
    unittest.main()
