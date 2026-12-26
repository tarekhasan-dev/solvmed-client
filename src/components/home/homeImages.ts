export const homeImages: {
  heroDoctor: string | null;
  heroCard: string | null;
  video: string | null;
  lab: string | null;
  departments: Record<string, (string | null)[]>;
} = {
  heroDoctor: "/images/home/hero-doctor.webp",
  heroCard: "/images/home/hero-card.jpg",
  video: "/images/home/video.jpg",
  lab: "/images/home/lab.jpg",
  departments: {
    Cardiology: [
      "/images/home/cardio-1.jpg",
      "/images/home/cardio-2.jpg",
      "/images/home/cardio-3.jpg",
    ],
    Neurology: [
      "/images/home/neuro-1.jpg",
      "/images/home/neuro-2.jpg",
      "/images/home/neuro-3.jpg",
    ],
    Pediatrics: [
      "/images/home/pedia-1.jpg",
      "/images/home/pedia-2.jpg",
      "/images/home/pedia-3.jpg",
    ],
    Dermatology: [
      "/images/home/derma-1.jpg",
      "/images/home/derma-2.jpg",
      "/images/home/derma-3.jpg",
    ],
    Orthopedics: [
      "/images/home/ortho-1.jpg",
      "/images/home/ortho-2.jpg",
      "/images/home/ortho-3.jpg",
    ],
  },
};