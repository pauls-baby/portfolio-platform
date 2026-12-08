# syntax=docker/dockerfile:1
# Shared image for the Spring Boot services. Build from a service folder, e.g.:
#   docker build -f ../spring-boot.Dockerfile -t pageview-ingest:local .     (inside apps/pageview-ingest)

# ---- Stage 1: build the jar with Maven ----
FROM --platform=$BUILDPLATFORM eclipse-temurin:21-jdk AS build
WORKDIR /src

# Dependencies first: this layer is reused as long as pom.xml doesn't change
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN --mount=type=cache,target=/root/.m2,sharing=locked ./mvnw -q -B dependency:go-offline

COPY src/ src/
# Tests already ran in CI (and need Docker themselves), so skip them here
RUN --mount=type=cache,target=/root/.m2,sharing=locked ./mvnw -q -B package -DskipTests \
 && cp target/*.jar application.jar \
 && java -Djarmode=tools -jar application.jar extract --layers --destination extracted

# ---- Stage 2: small runtime image (JRE only, no Maven, no source code) ----
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Run as an unprivileged user; a numeric UID lets Kubernetes verify "runAsNonRoot"
RUN addgroup -S -g 10001 app && adduser -S -u 10001 -G app app

# Layers ordered from least to most often changed, so a code change only rebuilds the last one
COPY --from=build /src/extracted/dependencies/ ./
COPY --from=build /src/extracted/spring-boot-loader/ ./
COPY --from=build /src/extracted/snapshot-dependencies/ ./
COPY --from=build /src/extracted/application/ ./

USER 10001

# Size the heap from the container's memory limit; exit on OutOfMemory so the platform restarts it
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError"
ENTRYPOINT ["java", "-jar", "application.jar"]
