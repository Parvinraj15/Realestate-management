# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-build
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build Spring Boot Backend with bundled Frontend static files
FROM eclipse-temurin:21-jdk AS backend-build
WORKDIR /backend
COPY backend/.mvn/ .mvn/
COPY backend/mvnw backend/pom.xml ./
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B
COPY backend/src ./src
COPY --from=frontend-build /frontend/build ./src/main/resources/static
RUN ./mvnw package -DskipTests -B

# Stage 3: Runtime (tuned for Render 512MB Free Tier)
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=backend-build /backend/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:+UseSerialGC", "-Xms128m", "-Xmx320m", "-XX:MaxMetaspaceSize=160m", "-jar", "app.jar"]
