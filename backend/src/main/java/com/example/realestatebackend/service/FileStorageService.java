package com.example.realestatebackend.service;

import com.example.realestatebackend.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");
    private final Path uploadLocation;

    public FileStorageService(@Value("${app.upload-dir:uploads}") String uploadDir) {
        this.uploadLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadLocation);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize upload directory", ex);
        }
    }

    public String storeImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded image file is empty");
        }
        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "image.jpg";
        String ext = "";
        int dotIdx = original.lastIndexOf('.');
        if (dotIdx >= 0 && dotIdx < original.length() - 1) {
            ext = original.substring(dotIdx + 1).toLowerCase();
        }
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new BadRequestException("Unsupported image format. Allowed: jpg, jpeg, png, webp, gif");
        }

        String filename = UUID.randomUUID() + "." + ext;
        try {
            Path target = this.uploadLocation.resolve(filename).normalize();
            if (!target.startsWith(this.uploadLocation)) {
                throw new BadRequestException("Invalid file path");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/" + filename;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store image file", ex);
        }
    }
}
