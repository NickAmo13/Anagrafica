# Stadio 1: build del JAR con Maven
# eclipse-temurin è la distribuzione OpenJDK consigliata per produzione
FROM maven:3.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app

# Copiamo prima solo il pom.xml e scarichiamo le dipendenze.
# Docker mette in cache ogni layer: se il pom.xml non cambia,
# il prossimo build salta questo passaggio (risparmio di 2-3 minuti).
COPY pom.xml .
RUN mvn dependency:go-offline -q

# Ora copiamo il codice sorgente e costruiamo il JAR.
# -DskipTests: i test si eseguono in CI, non dentro Docker build.
COPY src ./src
RUN mvn package -DskipTests -q

# Stadio 2: immagine runtime minimale (solo JRE, niente Maven)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copiamo solo il JAR dal builder. Il sorgente non entra in produzione.
COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
