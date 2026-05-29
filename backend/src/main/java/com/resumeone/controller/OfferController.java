package com.resumeone.controller;

import com.resumeone.dto.OfferDto;
import com.resumeone.service.OfferService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/offers")
public class OfferController {

    @Autowired
    private OfferService offerService;

    @PostMapping
    public ResponseEntity<OfferDto> createOffer(Principal principal, @Valid @RequestBody OfferDto dto) {
        return ResponseEntity.ok(offerService.createOffer(principal.getName(), dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OfferDto> updateOffer(
            Principal principal,
            @PathVariable("id") UUID id,
            @Valid @RequestBody OfferDto dto) {
        return ResponseEntity.ok(offerService.updateOffer(principal.getName(), id, dto));
    }

    @GetMapping
    public ResponseEntity<List<OfferDto>> getOffers(Principal principal) {
        return ResponseEntity.ok(offerService.getOffers(principal.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteOffer(Principal principal, @PathVariable("id") UUID id) {
        offerService.deleteOffer(principal.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Offer deleted successfully"));
    }
}
