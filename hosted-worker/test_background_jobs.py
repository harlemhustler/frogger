import sys,unittest,time
from pathlib import Path
from threading import Event
sys.path.insert(0,str(Path(__file__).parent))
import server,background_jobs as queue
class QueueTests(unittest.TestCase):
 def test_scoped_jobs_busy_and_output(self):
  queue._jobs.clear();entered=Event();release=Event();original=queue.remove_background
  def processor(payload):entered.set();release.wait(2);return {'status':'completed','outputFiles':[{'path':'No Background/test_nobg.png','data':'fixture'}]}
  queue.remove_background=processor
  try:
   value=server.run_sort({'operation':'background-start','accountScope':'a'*64,'requestId':'test-retry','files':[{'name':'test.png'}]});self.assertEqual(value['status'],'processing');self.assertTrue(entered.wait(1))
   retry=server.run_sort({'operation':'background-start','accountScope':'a'*64,'requestId':'test-retry','files':[{'name':'test.png'}]});self.assertEqual(retry['jobId'],value['jobId'])
   self.assertEqual(server.run_sort({'operation':'background-start','accountScope':'b'*64,'files':[{}]})['status'],'busy')
   denied=server.run_sort({'operation':'background-status','accountScope':'b'*64,'jobId':value['jobId']});self.assertEqual(denied['status'],'failed');self.assertNotIn('outputFiles',denied)
   release.set()
   for _ in range(100):
    status=server.run_sort({'operation':'background-status','accountScope':'a'*64,'jobId':value['jobId']})
    if status['status']=='completed':break
    time.sleep(.01)
   self.assertEqual(status['outputFiles'][0]['path'],'No Background/test_nobg.png')
   with self.assertRaises(ValueError):server.run_sort({'operation':'background-status','jobId':value['jobId']})
  finally:release.set();queue.remove_background=original
if __name__=='__main__':unittest.main()
