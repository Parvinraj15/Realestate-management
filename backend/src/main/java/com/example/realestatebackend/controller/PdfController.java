package com.example.realestatebackend.controller;

import com.example.realestatebackend.service.PdfReportService;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.MalformedURLException;
import java.nio.file.Path;

@RestController
@RequestMapping("/api/pdfs")
public class PdfController {

    private final PdfReportService pdfReportService;

    public PdfController(PdfReportService pdfReportService) {
        this.pdfReportService = pdfReportService;
    }

    @GetMapping("/{filename:.+}")
    public ResponseEntity<Resource> downloadPdf(@PathVariable String filename) throws MalformedURLException {
        Path file = pdfReportService.resolvePdfPath(filename);
        if (file == null) {
            return ResponseEntity.notFound().build();
        }
        Resource resource = new UrlResource(file.toUri());
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + file.getFileName() + "\"")
                .body(resource);
    }
}
