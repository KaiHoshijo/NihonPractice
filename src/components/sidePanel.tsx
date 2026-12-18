import React, { useEffect } from 'react';
import {
  Animated, Modal, Dimensions, Pressable, StyleSheet, View, useAnimatedValue
} from 'react-native';

const PANEL_WIDTH = Dimensions.get('window').width * 0.75;

interface SidePanelProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function SidePanel({ visible, onClose, children }: SidePanelProps) {
  const slideAnim = useAnimatedValue(PANEL_WIDTH);

  const handleClose = () => {
    Animated.timing(slideAnim, {
      toValue: PANEL_WIDTH,
      duration: 200,
      useNativeDriver: true,
    }).start(() => onClose());
  };

  useEffect(() => {
    if (visible) {
      slideAnim.current = PANEL_WIDTH; // reset to off-screen position
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      {visible && (
        <View style={styles.overlay}>
          <Pressable style={styles.backdrop} onPress={handleClose} />
          <Animated.View
            style={[styles.panel, { transform: [{ translateX: slideAnim }]} ]}
          >
            {children}
          </Animated.View>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  backdrop: {
    flex: 1,
  },
  panel: {
    width: PANEL_WIDTH,
    height: '100%',
    backgroundColor: '#FFFFFF',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
});
