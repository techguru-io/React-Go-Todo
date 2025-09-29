# Build the Go application
FROM golang:1.21-alpine AS builder

WORKDIR /app
COPY backend/ .
RUN go mod download
RUN go build -o main .

# Final stage
FROM alpine:latest
RUN apk --no-cache add ca-certificates
WORKDIR /root/
COPY --from=builder /app/main .
EXPOSE 8080
CMD ["./main"]