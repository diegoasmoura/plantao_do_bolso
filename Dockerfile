FROM python:3.13-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 PORT=8090
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY *.py ./
COPY static ./static
USER nobody
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s CMD ["python","-c","import os,urllib.request as u;u.urlopen('http://127.0.0.1:'+os.environ['PORT']+'/p',timeout=4)"]
CMD ["python","servidor.py"]
