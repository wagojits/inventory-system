FROM mongo:7.0

RUN mkdir -p /opt/keyfile && \
    openssl rand -base64 756 > /opt/keyfile/mongo-keyfile && \
    chmod 400 /opt/keyfile/mongo-keyfile && \
    chown mongodb:mongodb /opt/keyfile/mongo-keyfile

RUN mkdir -p /var/log/mongodb && chown mongodb:mongodb /var/log/mongodb

COPY mongod.conf /etc/mongod.conf

CMD ["mongod", "-f", "/etc/mongod.conf"]