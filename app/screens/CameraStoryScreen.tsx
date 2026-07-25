/**
 * CameraStoryScreen — wired into App.tsx, opened from inside EventChatScreen.
 *
 * Snapchat-style capture: tap the shutter for a quick photo, press and hold
 * to record video, and while still holding, drag your finger up to zoom in
 * (down zooms back out) — all with the same thumb, no need to also pinch.
 * Releasing stops the recording (or does nothing extra for a photo, which
 * already fired on release-without-hold). Then watch it back, retake, or
 * post to that event's story. Capped at 3 posts per event per user —
 * enforced by the caller (App.tsx), not here.
 */
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useRef, useState } from 'react';
import {
  GestureResponderEvent,
  Image,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MediaType } from '../types';

const MAX_RECORD_SECONDS = 15;
const HOLD_THRESHOLD_MS = 220; // shorter hold than this = treated as a tap (photo)
const ZOOM_DRAG_RANGE_PX = 200; // full drag-up distance to go from 0 to max zoom

type Captured = { uri: string; type: MediaType };

function MediaPreview({ uri, type }: { uri: string; type: MediaType }) {
  if (type === 'photo') {
    return <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />;
  }
  return <VideoPlayerPreview uri={uri} />;
}

function VideoPlayerPreview({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.play();
  });

  return (
    <VideoView
      style={StyleSheet.absoluteFill}
      player={player}
      nativeControls
      contentFit="cover"
    />
  );
}

export default function CameraStoryScreen({
  eventTitle,
  onBack,
  onPosted,
}: {
  eventTitle: string;
  onBack: () => void;
  onPosted: (uri: string, durationSec: number, mediaType: MediaType) => void;
}) {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [isRecording, setIsRecording] = useState(false);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [captured, setCaptured] = useState<Captured | null>(null);
  const [zoom, setZoom] = useState(0);
  const [cameraMode, setCameraMode] = useState<'picture' | 'video'>('picture');

  const cameraRef = useRef<CameraView>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const zoomRef = useRef(0);
  const isRecordingRef = useRef(false);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const dragStartZoomRef = useRef(0);

  const permissionsReady = cameraPermission?.granted && micPermission?.granted;

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (photo?.uri) {
        setCaptured({ uri: photo.uri, type: 'photo' });
      }
    } catch (err) {
      console.log('[CameraStoryScreen] photo capture failed:', err);
    }
  };

  const startRecording = async () => {
    if (!cameraRef.current || isRecordingRef.current) return;
    isRecordingRef.current = true;
    setIsRecording(true);
    setRecordedSeconds(0);
    setCameraMode('video');

    timerRef.current = setInterval(() => {
      setRecordedSeconds((s) => s + 1);
    }, 1000);

    // Give the CameraView a beat to switch into video mode before recording.
    await new Promise((resolve) => setTimeout(resolve, 100));

    try {
      const video = await cameraRef.current.recordAsync({
        maxDuration: MAX_RECORD_SECONDS,
      });
      if (video?.uri) {
        setCaptured({ uri: video.uri, type: 'video' });
      }
    } catch (err) {
      console.log('[CameraStoryScreen] recording failed:', err);
    } finally {
      if (timerRef.current) clearInterval(timerRef.current);
      isRecordingRef.current = false;
      setIsRecording(false);
      setCameraMode('picture');
    }
  };

  const stopRecording = () => {
    if (!cameraRef.current || !isRecordingRef.current) return;
    cameraRef.current.stopRecording();
  };

  // A single responder on the shutter handles all three gestures:
  // - released quickly (before HOLD_THRESHOLD_MS) → it was a tap → photo
  // - held past the threshold → recording starts
  // - while held, dragging the same finger up/down adjusts zoom
  const shutterResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt: GestureResponderEvent) => {
        dragStartYRef.current = evt.nativeEvent.pageY;
        dragStartZoomRef.current = zoomRef.current;

        if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
        holdTimerRef.current = setTimeout(() => {
          holdTimerRef.current = null;
          startRecording();
        }, HOLD_THRESHOLD_MS);
      },
      onPanResponderMove: (evt: GestureResponderEvent) => {
        if (!isRecordingRef.current || dragStartYRef.current == null) return;
        const dy = dragStartYRef.current - evt.nativeEvent.pageY; // up = positive
        const nextZoom = Math.min(
          1,
          Math.max(0, dragStartZoomRef.current + dy / ZOOM_DRAG_RANGE_PX)
        );
        zoomRef.current = nextZoom;
        setZoom(nextZoom);
      },
      onPanResponderRelease: () => {
        if (holdTimerRef.current) {
          // Released before the hold threshold fired — it was a tap.
          clearTimeout(holdTimerRef.current);
          holdTimerRef.current = null;
          takePhoto();
        } else if (isRecordingRef.current) {
          stopRecording();
        }
        dragStartYRef.current = null;
      },
      onPanResponderTerminate: () => {
        if (holdTimerRef.current) {
          clearTimeout(holdTimerRef.current);
          holdTimerRef.current = null;
        } else if (isRecordingRef.current) {
          stopRecording();
        }
        dragStartYRef.current = null;
      },
    })
  ).current;

  if (!cameraPermission || !micPermission) {
    return <View style={styles.container} />;
  }

  if (!permissionsReady) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Universe needs camera and microphone access to post to {eventTitle}'s live story.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={async () => {
            await requestCameraPermission();
            await requestMicPermission();
          }}
        >
          <Text style={styles.permissionButtonText}>Allow Camera & Mic</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backLink}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const retake = () => {
    setCaptured(null);
    setRecordedSeconds(0);
    setZoom(0);
    zoomRef.current = 0;
  };

  const postToStory = () => {
    if (!captured) return;
    const durationSec = captured.type === 'video' ? recordedSeconds : 3;
    onPosted(captured.uri, durationSec, captured.type);
  };

  if (captured) {
    return (
      <View style={styles.container}>
        <MediaPreview uri={captured.uri} type={captured.type} />
        <View style={styles.previewTopOverlay} pointerEvents="none">
          <Text style={styles.previewHint}>
            {captured.type === 'photo' ? 'Post or retake' : 'Watch it back, then post or retake'}
          </Text>
        </View>
        <View style={styles.previewActions}>
          <TouchableOpacity onPress={retake}>
            <Text style={styles.retakeText}>Retake</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.postButton} onPress={postToStory}>
            <Text style={styles.postButtonText}>Post to {eventTitle} story</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* CameraView doesn't support children (expo-camera warning) — overlay
          elements are absolutely-positioned siblings instead. */}
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        mode={cameraMode}
        zoom={zoom}
      />

      <View style={styles.overlay} pointerEvents="box-none">
        <TouchableOpacity onPress={onBack} style={styles.backButton} hitSlop={8}>
          <Text style={styles.backButtonText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.eventBadge}>Posting to: {eventTitle}</Text>
      </View>

      {isRecording && (
        <View style={styles.recordingBadge} pointerEvents="none">
          <Text style={styles.recordingBadgeText}>
            ● REC {recordedSeconds}s / {MAX_RECORD_SECONDS}s
          </Text>
        </View>
      )}

      <View style={styles.shutterRow} pointerEvents="box-none">
        <Text style={styles.holdHint}>
          {isRecording ? 'Swipe up/down to zoom · release to stop' : 'Tap for photo · hold for video'}
        </Text>
        <View
          style={[styles.shutterButton, isRecording && styles.shutterButtonActive]}
          {...shutterResponder.panHandlers}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 54,
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  eventBadge: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  recordingBadge: {
    position: 'absolute',
    top: 98,
    alignSelf: 'center',
    backgroundColor: 'rgba(220,38,38,0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  recordingBadgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  shutterRow: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
    alignItems: 'center',
  },
  holdHint: {
    color: '#fff',
    fontSize: 12,
    marginBottom: 10,
    opacity: 0.8,
  },
  shutterButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: '#fff',
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  shutterButtonActive: {
    backgroundColor: 'rgba(220,38,38,0.6)',
    borderColor: '#DC2626',
  },
  previewTopOverlay: {
    position: 'absolute',
    top: 60,
    width: '100%',
    alignItems: 'center',
  },
  previewHint: {
    color: '#fff',
    fontSize: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  previewActions: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  retakeText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  postButton: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  postButtonText: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 14,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  permissionText: {
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },
  permissionButton: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginBottom: 16,
  },
  permissionButtonText: {
    color: '#111827',
    fontWeight: '700',
  },
  backLink: {
    color: '#9CA3AF',
    fontSize: 14,
  },
});
