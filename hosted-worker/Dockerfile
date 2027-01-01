FROM python:3.12-slim
WORKDIR /app
ENV U2NET_HOME=/app/models OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
COPY hosted-worker/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt
COPY FROGGER/frogger.py FROGGER/frogger.py
COPY hosted-worker/server.py hosted-worker/background.py hosted-worker/background_jobs.py hosted-worker/u2netp_cpu.py hosted-worker/download_model.py hosted-worker/
RUN python hosted-worker/download_model.py
USER 65534:65534
EXPOSE 8080
CMD ["python", "hosted-worker/server.py"]
