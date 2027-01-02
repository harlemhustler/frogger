"""Small account-scoped, transient background queue. One image job runs at a time."""
import re,time,gc,sys,ctypes
from threading import Lock,Thread
from uuid import uuid4
from background import remove_background
_jobs={};_guard=Lock();TTL=1800

def background_job(payload):
    scope=payload.get('accountScope','')
    if not isinstance(scope,str) or not re.fullmatch(r'[a-f0-9]{64}',scope):raise ValueError('Missing account scope')
    with _guard:
        now=time.monotonic()
        for key in list(_jobs):
            if _jobs[key]['status']!='processing' and now-_jobs[key]['created']>TTL:del _jobs[key]
        if payload.get('operation')=='background-status':
            job=_jobs.get(payload.get('jobId',''))
            if not job or job['scope']!=scope:return {'status':'failed','error':'This background job is unavailable. Run the operation again.'}
            return {'jobId':job['id'],'status':job['status'],**(job.get('result') or {}),**({'error':job['error']} if job.get('error') else {})}
        if payload.get('operation')!='background-start' or not isinstance(payload.get('files'),list) or len(payload['files'])!=1:raise ValueError('Process one image at a time')
        request_id=payload.get('requestId')
        if request_id:
            for job in _jobs.values():
                if job['scope']==scope and job.get('requestId')==request_id:return {'jobId':job['id'],'status':job['status'],**(job.get('result') or {})}
        if any(job['status']=='processing' for job in _jobs.values()):return {'status':'busy','error':'Another background image is processing. Retry shortly.'}
        if len(_jobs)>=4:
            oldest=min(_jobs,key=lambda key:_jobs[key]['created']);del _jobs[oldest]
        identifier=str(uuid4());_jobs[identifier]={'id':identifier,'scope':scope,'requestId':request_id,'status':'processing','created':now}
    def run():
        try:
            result=remove_background(payload)
            # Release image/native allocator working pages before the next image.
            gc.collect()
            if sys.platform.startswith('linux'):
                try:ctypes.CDLL(None).malloc_trim(0)
                except (AttributeError,OSError):pass
            with _guard:_jobs[identifier].update(status='completed',result=result)
        except Exception:
            with _guard:_jobs[identifier].update(status='failed',error='Background removal failed. Retry with a supported image.')
    Thread(target=run,daemon=True).start()
    return {'jobId':identifier,'status':'processing'}
