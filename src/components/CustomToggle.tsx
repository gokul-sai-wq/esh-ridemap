import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

interface CustomToggleProps {
  value: boolean;
  onValueChange: (next: boolean) => void;
}

export const CustomToggle: React.FC<CustomToggleProps> = ({ value, onValueChange }) => (
  <TouchableOpacity
    activeOpacity={0.85}
    onPress={() => onValueChange(!value)}
    style={[styles.track, value ? styles.trackOn : styles.trackOff]}
  >
    <View style={[styles.thumb, value ? styles.thumbOn : styles.thumbOff]} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  track: {
    width: 50,
    height: 29,
    borderRadius: 15,
    padding: 3,
    justifyContent: 'center',
  },
  trackOn: {
    backgroundColor: Colors.lime,
  },
  trackOff: {
    backgroundColor: '#CBD5E1',
  },
  thumb: {
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 2,
    elevation: 2,
  },
  thumbOn: {
    alignSelf: 'flex-end',
  },
  thumbOff: {
    alignSelf: 'flex-start',
  },
});
