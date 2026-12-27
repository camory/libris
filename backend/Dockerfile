FROM eclipse-temurin:25.0.4_7-jdk-noble AS build
WORKDIR /workspace
COPY gradlew settings.gradle.kts build.gradle.kts gradle.properties ./
COPY gradle gradle
RUN mkdir -p src/main/kotlin \
    && echo 'fun main() {}' > src/main/kotlin/Stub.kt \
    && ./gradlew --no-daemon bootJar \
    && rm -rf src build
COPY . .
ARG VERSION=dev
RUN ./gradlew --no-daemon bootJar -Pversion=$VERSION

FROM eclipse-temurin:25.0.4_7-jre-noble
ARG VERSION=dev
LABEL org.opencontainers.image.version=$VERSION
LABEL org.opencontainers.image.source=https://github.com/camory/libris
RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
RUN useradd --system --create-home libris \
    && mkdir -p /var/lib/libris/covers \
    && chown -R libris:libris /var/lib/libris
COPY --from=build /workspace/build/libs/*.jar /app/app.jar
USER libris
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=30s --retries=3 \
    CMD curl -fsS http://localhost:8080/actuator/health || exit 1
CMD ["java", "-jar", "/app/app.jar"]
