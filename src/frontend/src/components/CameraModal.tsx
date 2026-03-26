import { Camera, RefreshCw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCamera } from "../camera/useCamera";

interface CameraModalProps {
  onPhotoCapture: (file: File) => void;
  onClose: () => void;
}

export default function CameraModal({
  onPhotoCapture,
  onClose,
}: CameraModalProps) {
  const [view, setView] = useState<"live" | "preview">("live");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);

  const {
    isActive,
    isSupported,
    error,
    isLoading,
    startCamera,
    stopCamera,
    capturePhoto,
    switchCamera,
    videoRef,
    canvasRef,
  } = useCamera({
    facingMode: "environment",
    quality: 0.9,
    format: "image/jpeg",
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: start/stop camera only on mount/unmount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleCapture = async () => {
    const file = await capturePhoto();
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setCapturedFile(file);
      setView("preview");
    }
  };

  const handleRetake = async () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setCapturedFile(null);
    setView("live");
    await startCamera();
  };

  const handleUsePhoto = () => {
    if (capturedFile) {
      onPhotoCapture(capturedFile);
      onClose();
    }
  };

  return (
    <div
      data-ocid="camera.modal"
      className="fixed inset-0 z-50 bg-black flex flex-col"
    >
      {view === "live" ? (
        <>
          {/* Top bar */}
          <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 pt-4">
            <button
              type="button"
              data-ocid="camera.close_button"
              aria-label="Close camera"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              type="button"
              data-ocid="camera.toggle"
              aria-label="Switch camera"
              onClick={() => switchCamera()}
              disabled={isLoading || !isActive}
              className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-colors disabled:opacity-40"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>

          {/* Camera preview */}
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            {isSupported === false ? (
              <div className="flex flex-col items-center gap-3 text-white px-6 text-center">
                <Camera className="w-12 h-12 opacity-50" />
                <p className="text-lg font-semibold">Camera not supported</p>
                <p className="text-sm opacity-70">
                  Your browser does not support camera access.
                </p>
              </div>
            ) : error ? (
              <div
                data-ocid="camera.error_state"
                className="flex flex-col items-center gap-3 text-white px-6 text-center"
              >
                <Camera className="w-12 h-12 opacity-50" />
                <p className="text-lg font-semibold">Camera error</p>
                <p className="text-sm opacity-70">{error.message}</p>
                <button
                  type="button"
                  onClick={() => startCamera()}
                  className="mt-2 px-4 py-2 bg-white text-black rounded-full text-sm font-semibold hover:bg-white/90 transition-colors"
                >
                  Try again
                </button>
              </div>
            ) : (
              <div
                className="relative w-full"
                style={{ aspectRatio: "9/16", maxHeight: "100%" }}
              >
                <video
                  ref={videoRef}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  playsInline
                  muted
                  autoPlay
                />
                {isLoading && (
                  <div
                    data-ocid="camera.loading_state"
                    className="absolute inset-0 flex items-center justify-center bg-black/60"
                  >
                    <div className="flex flex-col items-center gap-3 text-white">
                      <div className="w-10 h-10 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm">Starting camera…</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Capture button */}
          <div className="flex items-center justify-center pb-10 pt-6">
            <button
              type="button"
              data-ocid="camera.primary_button"
              aria-label="Take photo"
              onClick={handleCapture}
              disabled={!isActive || isLoading}
              className="w-20 h-20 rounded-full border-4 border-white bg-white/20 hover:bg-white/30 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <div className="w-14 h-14 rounded-full bg-white" />
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Preview */}
          <div className="flex-1 relative overflow-hidden">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Captured preview"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* Bottom bar */}
          <div className="flex items-center justify-between px-10 py-8 bg-black">
            <button
              type="button"
              data-ocid="camera.secondary_button"
              onClick={handleRetake}
              className="flex flex-col items-center gap-1 text-white"
            >
              <div className="w-12 h-12 rounded-full border-2 border-white/60 flex items-center justify-center hover:bg-white/10 transition-colors">
                <RefreshCw className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium tracking-wide">Retake</span>
            </button>

            <button
              type="button"
              data-ocid="camera.confirm_button"
              onClick={handleUsePhoto}
              disabled={!capturedFile}
              className="flex flex-col items-center gap-1 text-white"
            >
              <div className="w-16 h-16 rounded-full bg-[#25D366] flex items-center justify-center hover:bg-[#20b858] transition-colors disabled:opacity-40 shadow-lg">
                <svg
                  viewBox="0 0 24 24"
                  className="w-7 h-7"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-label="Confirm"
                  role="img"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <span className="text-xs font-medium tracking-wide">
                Use Photo
              </span>
            </button>
          </div>
        </>
      )}

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
}
