// Slide-down notification for events like badge earned, mission complete, points awarded
// Used throughout the app for user feedback
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { CheckCircle, Info, XCircle } from 'lucide-react-native';

type ToastType = 'success' | 'info' | 'error';

interface ToastState {
  message: string;
  type: ToastType;
  visible: boolean;
}

interface ToastContextType {
  show: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const TOAST_COLORS: Record<ToastType, { bg: string; border: string }> = {
  success: { bg: '#052e16', border: '#22c55e' },
  info: { bg: '#1a3a28', border: '#166534' },
  error: { bg: '#3f0f0f', border: '#ef4444' },
};

/** Renders the animated toast banner and provides show() via context */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState>({ message: '', type: 'info', visible: false });
  const translateY = useSharedValue(-80);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    translateY.value = withTiming(-80, { duration: 300 }, (finished) => {
      if (finished) {
        runOnJS(setToast)((prev: ToastState) => ({ ...prev, visible: false }));
      }
    });
  }, [translateY]);

  const show = useCallback(
    (message: string, type: ToastType = 'info') => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);

      setToast({ message, type, visible: true });
      translateY.value = withTiming(0, { duration: 300 });

      dismissTimer.current = setTimeout(() => {
        hide();
      }, 3000);
    },
    [hide, translateY],
  );

  useEffect(() => {
    return () => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const colors = TOAST_COLORS[toast.type];
  const Icon = toast.type === 'success' ? CheckCircle : toast.type === 'error' ? XCircle : Info;

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {toast.visible && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: 48,
              left: '5%',
              width: '90%',
              zIndex: 999,
              backgroundColor: colors.bg,
              borderColor: colors.border,
              borderRadius: 16,
              padding: 14,
              borderWidth: 1,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            },
            animatedStyle,
          ]}
        >
          <Icon size={20} color={colors.border} />
          <Text style={{ color: '#f0fdf4', fontSize: 14, flex: 1 }}>{toast.message}</Text>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}

/** Hook to show toast notifications from any screen */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
