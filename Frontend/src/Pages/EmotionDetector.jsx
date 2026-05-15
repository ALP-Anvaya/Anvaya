import React, { useEffect, useRef, useState, useCallback} from "react";
import { FaceMesh } from "@mediapipe/face_mesh";

const emotionLabels = [
    "angry",
    "disgust",
    "fear",
    "happy",
    "neutral",
    "sad",
    "surprise",
  ];

// Custom hook to keep track of the previous value of a state/prop
function usePrevious(value) {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}

export default function EmotionDetector({
  onLandmarksDetected, // Callback when face landmarks are detected
  submitSignal,         // Signal to finalize emotion capture
  onFinalEmotion,       // Callback to send final emotion result
  questionId,           // ID of the current quiz question
  showLabel = true,     // Flag to display emotion label below camera
}) {
  const videoRef = useRef(null);           // Reference to video element
  const faceMeshRef = useRef(null);        // Reference to MediaPipe FaceMesh instance
  const mediaStream = useRef(null);        // Reference to media stream
  const [emotion, setEmotion] = useState("Initializing..."); // Detected emotion state
  const [finalized, setFinalized] = useState(false);         // Whether emotion capture has been finalized
  

  const emotionProbList = useRef([]);   // Stores raw emotion probabilities
  const questionFrames = useRef([]);    // Emotion probabilities for current question
  const frameCount = useRef(0);         // Total frames captured

  const prevSignal = usePrevious(submitSignal);
  const prevQuestionId = usePrevious(questionId);

  // Function to send facial landmarks to backend and receive emotion predictions
  // eslint-disable-next-line react-hooks/exhaustive-deps
 const sendLandmarksToBackend = useCallback(async (landmarks) => {
  try {
    const flatLandmarks = landmarks[0]
      .slice(0, 468)
      .flatMap((point) => [point.x, point.y, point.z]);

    // ✅ use backticks, not quotes/braces
    const response = await fetch(
      `${process.env.REACT_APP_MODEL_URL}/predict`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ landmarks: flatLandmarks }),
      }
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();

    if (!data?.probabilities || !data.emotion) {
      throw new Error("Invalid emotion data");
    }

    // Save probability and frame data
    questionFrames.current.push(data.probabilities);
    emotionProbList.current.push(data.probabilities);
    frameCount.current += 1;

    // Determine final emotion label
    const detectedEmotion = data.emotion.toLowerCase();

    const validEmotion = emotionLabels.includes(detectedEmotion)
      ? detectedEmotion
      : "neutral";

    setEmotion(validEmotion);

    onLandmarksDetected?.(landmarks[0]);

    console.log(
      `📸 [Q${questionId}] Frame ${frameCount.current}: ${validEmotion}`
    );
  } catch (err) {
    console.error("❌ Emotion prediction error:", err);
  }
}, [questionId, onLandmarksDetected]);

// Calculate average emotion and finalize
// eslint-disable-next-line react-hooks/exhaustive-deps
const finalizeEmotionCapture = useCallback(() => {
  if (finalized || questionFrames.current.length === 0) return;

  setFinalized(true);

  const sums = new Array(questionFrames.current[0].length).fill(0);

  for (const probs of questionFrames.current) {
    probs.forEach((p, i) => (sums[i] += p));
  }

  const avg = sums.map(
    (sum) => sum / questionFrames.current.length
  );

  const maxIndex = avg.indexOf(Math.max(...avg));

  let finalEmotion = emotionLabels[maxIndex];

  if (!finalEmotion || finalEmotion === "Unknown") {
    finalEmotion = "neutral";
  }

  setEmotion(finalEmotion);

  console.log(
    `✅ Final emotion for Q${questionId}: ${finalEmotion}`
  );

  onFinalEmotion?.(finalEmotion);

}, [finalized, questionId, onFinalEmotion]);

  // Stop camera and clean up
  const stopCamera = () => {
    console.log("🛑 Stopping camera...");
    if (mediaStream.current) {
      mediaStream.current.getTracks().forEach((track) => track.stop());
    }
    if (faceMeshRef.current?.__captureInterval) {
      clearInterval(faceMeshRef.current.__captureInterval);
    }
    faceMeshRef.current = null;
  };

  // Reset state when a new question starts
  useEffect(() => {
    if (questionId !== prevQuestionId) {
      console.log(`🔄 Question ${questionId} started`);
      questionFrames.current = [];
      frameCount.current = 0;
      setFinalized(false);
      setEmotion("Detecting...");
    }
  }, [questionId, prevQuestionId]);

  // Finalize emotion when submitSignal is triggered
  useEffect(() => {
  if (submitSignal && submitSignal !== prevSignal && !finalized) {
    console.log("🚨 Submit signal received");
    finalizeEmotionCapture();
  }
}, [submitSignal, prevSignal, finalized, finalizeEmotionCapture]);

  // Initialize camera and FaceMesh when component mounts
  useEffect(() => {
    let isUnmounted = false;

    const startDetection = async () => {
      try {
        const video = videoRef.current;
        if (!video) throw new Error("Video element not found");

        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        mediaStream.current = stream;
        video.srcObject = stream;

        // Wait for metadata to load before playing
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject("Timeout"), 5000);
          video.onloadedmetadata = () => {
            clearTimeout(timeout);
            video.play();
            resolve();
          };
        });

        if (isUnmounted) return;

        // Initialize MediaPipe FaceMesh
        const faceMesh = new FaceMesh({
          locateFile: (file) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
        });

        faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        // Process results and send to backend
        faceMesh.onResults((results) => {
          if (results.multiFaceLandmarks?.length && !finalized) {
            sendLandmarksToBackend(results.multiFaceLandmarks);
          }
        });

        faceMeshRef.current = faceMesh;

        // Start processing frames at interval
        const interval = setInterval(() => {
          if (video && !finalized) {
            faceMesh.send({ image: video });
          }
        }, 3000); // every 3 seconds

        faceMeshRef.current.__captureInterval = interval;
        console.log("🎥 Camera + faceMesh started");
      } catch (err) {
        console.error("❌ Camera init error:", err);
        setEmotion("Camera error");
      }
    };

    startDetection();

    // Cleanup on unmount
    return () => {
      isUnmounted = true;
      stopCamera();
    };
  }, [finalized, sendLandmarksToBackend]);

  // UI: Video feed with optional emotion label
  return (
    <div
      style={{
        width: "160px",
        height: "190px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        borderRadius: "12px",
        overflow: "hidden",
        backgroundColor: "#fff",
        boxShadow: "0 0 10px rgba(0, 0, 0, 0.2)",
      }}
    >
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{
          width: "160px",
          height: "160px",
          objectFit: "cover",
          borderTopLeftRadius: "12px",
          borderTopRightRadius: "12px",
          backgroundColor: "#000",
        }}
      />
      {showLabel && (
        <div
          style={{
            width: "100%",
            textAlign: "center",
            fontSize: "14px",
            fontWeight: "bold",
            color: "#333",
            padding: "4px 0",
          }}
        >
          🧠 {emotion}
        </div>
      )}
    </div>
  );
}
