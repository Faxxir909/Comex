"use client";
import { useState } from "react";
import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/primitives";
export function SamplePlayer() {
  const [playing, setPlaying] = useState(false);
  const [slide, setSlide] = useState(0);
  const slides = [
    "Una operación conecta origen y destino.",
    "Distintos actores coordinan documentos y decisiones.",
    "Un caso educativo permite explorar el recorrido.",
  ];
  return (
    <div className="sample-player">
      <div
        className="video-placeholder"
        aria-label="Reproductor visual de demostración sin video ni audio"
      >
        <span className="eyebrow">MAQUETA DE REPRODUCTOR · SIN ARCHIVO AUDIOVISUAL</span>
        <strong>{playing ? slides[slide] : "Explorá la experiencia de una clase."}</strong>
        <Button variant="outline" onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={18} /> : <Play size={18} />}{" "}
          {playing ? "Pausar demostración" : "Iniciar demostración visual"}
        </Button>
        <span>
          {slide + 1} / {slides.length} · No reproduce video ni sonido
        </span>
      </div>
      <div className="actions">
        <Button variant="outline" disabled={slide === 0} onClick={() => setSlide(slide - 1)}>
          Anterior
        </Button>
        <Button
          variant="outline"
          disabled={slide === slides.length - 1}
          onClick={() => setSlide(slide + 1)}
        >
          Siguiente
        </Button>
      </div>
    </div>
  );
}
