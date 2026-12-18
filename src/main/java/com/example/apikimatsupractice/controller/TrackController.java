package com.example.apikimatsupractice.controller;

import com.example.apikimatsupractice.dto.Track;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;
import com.example.apikimatsupractice.service.TrackService;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/tracks")
public class TrackController {
    private final TrackService trackService;

    public TrackController(TrackService trackService) {
        this.trackService = trackService;
    }

    @GetMapping
    public ResponseEntity<List<Track>> getAllTracks(){
        List<Track> tracks = trackService.findAll();
        return ResponseEntity.ok(tracks);
    }

    @PostMapping
    public ResponseEntity<Track> saveTracks(@RequestBody Track track,
                                                  UriComponentsBuilder uriBuilder){
            Track createdTrack = trackService.saveTrack(track);
            URI location = uriBuilder.path("/api/tracks/{id}").buildAndExpand(createdTrack.getId()).toUri();
            return ResponseEntity.created(location).body(createdTrack);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Track> findById(@PathVariable long id){
        Track track = trackService.findById(id);
        return ResponseEntity.ok(track);
    }

    @DeleteMapping("/{id}/delete")
    public ResponseEntity<Void> delete(@PathVariable long id){
        trackService.delete(id);
        return ResponseEntity.noContent().build();
    }
    
    @PutMapping("/{id}/update")
    public ResponseEntity<Track> update(@PathVariable long id,
                                       @RequestBody Track track ){
        trackService.update(track, id);
        return ResponseEntity.ok(track);
    }

}
