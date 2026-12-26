"use client";
type FaceCropResult = {
  dataUrl: string;
  faceDetected: boolean;
  detectorAvailable: boolean;
};
let detectorPromise:
  | Promise<import("@mediapipe/tasks-vision").FaceDetector>
  | null = null;
async function getFaceDetector() {
  if (!detectorPromise) {
    detectorPromise = (async () => {
      const { FaceDetector, FilesetResolver } = await import(
        "@mediapipe/tasks-vision"
      );
      const vision = await FilesetResolver.forVisionTasks(
        "/mediapipe/wasm"
      );
      return FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "/models/blaze_face_short_range.tflite",
          delegate: "CPU",
        },
        runningMode: "IMAGE",
        minDetectionConfidence: 0.5,
      });
    })().catch((error) => {
      detectorPromise = null;
      throw error;
    });
  }
  return detectorPromise;
}
function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
export async function createFaceFocusedProfileImage(
  file: File
): Promise<FaceCropResult> {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Unable to process this image.");
    }
    const imageWidth = image.width;
    const imageHeight = image.height;
    const fallbackSide = Math.min(imageWidth, imageHeight);
    let cropX = (imageWidth - fallbackSide) / 2;
    let cropY = (imageHeight - fallbackSide) / 2;
    let faceDetected = false;
    let detectorAvailable = true;
    try {
      const detector = await getFaceDetector();
      const result = detector.detect(image);
      const largestFace = result.detections
        .filter((detection) => {
          const box = detection.boundingBox;
          return Boolean(box && box.width > 0 && box.height > 0);
        })
        .sort((a, b) => {
          const boxA = a.boundingBox!;
          const boxB = b.boundingBox!;
          return boxB.width * boxB.height - boxA.width * boxA.height;
        })[0];
      const face = largestFace?.boundingBox;
      if (face) {
        const centerX = face.originX + face.width / 2;
        const centerY = face.originY + face.height / 2 + face.height * 0.1;
        const desiredSide = Math.max(
          face.width * 2.2,
          face.height * 2.5
        );
        const side = Math.min(
          Math.max(desiredSide, Math.min(imageWidth, imageHeight) * 0.35),
          imageWidth,
          imageHeight
        );
        cropX = clamp(centerX - side / 2, 0, imageWidth - side);
        cropY = clamp(centerY - side / 2, 0, imageHeight - side);
        context.drawImage(
          image,
          cropX,
          cropY,
          side,
          side,
          0,
          0,
          256,
          256
        );
        faceDetected = true;
      } else {
        context.drawImage(
          image,
          cropX,
          cropY,
          fallbackSide,
          fallbackSide,
          0,
          0,
          256,
          256
        );
      }
    } catch {
      detectorAvailable = false;
      context.drawImage(
        image,
        cropX,
        cropY,
        fallbackSide,
        fallbackSide,
        0,
        0,
        256,
        256
      );
    }
    return {
      dataUrl: canvas.toDataURL("image/jpeg", 0.85),
      faceDetected,
      detectorAvailable,
    };
  } finally {
    image.close();
  }
}
