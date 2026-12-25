FROM ubuntu:24.04@sha256:541f4bc68ba6724c7bbf055e3f8e9fd1be134f690a5521a22e7904249ed82f09
ARG REFRESH
RUN echo "Packages $REFRESH" && apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
    ca-certificates curl git gh unzip python3 python3-venv libicu74 libkrb5-3 libssl3t64 libatomic1 liblttng-ust1t64 libunwind8 \
    && rm -rf /var/lib/apt/lists/* && python3 -m venv /opt/python && useradd --uid 10001 --home-dir /job runner
ENV PATH="/opt/python/bin:${PATH}" HOME=/job PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 PIP_DISABLE_PIP_VERSION_CHECK=1
ARG VERSION
ARG CHECKSUM
RUN mkdir /opt/runner && cd /opt/runner \
    && curl --proto '=https' --proto-redir '=https' -fsSL --retry 3 "https://github.com/actions/runner/releases/download/v$VERSION/actions-runner-linux-x64-$VERSION.tar.gz" -o /tmp/runner.tgz \
    && echo "$CHECKSUM  /tmp/runner.tgz" | sha256sum --check \
    && tar -xzf /tmp/runner.tgz && rm /tmp/runner.tgz
COPY proxy.py /opt/proxy.py
COPY start.py /opt/start.py
USER 10001:10001
WORKDIR /job
CMD ["python", "/opt/start.py"]
