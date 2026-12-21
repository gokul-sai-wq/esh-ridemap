import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, G, Polygon } from 'react-native-svg';
import { Colors } from '../theme/colors';

/**
 * Exact vector recreation of the user's attached RideMap pin/R emblem.
 */
export const RideMapPinMark: React.FC<{ size?: number; color?: string }> = ({
  size = 24,
  color = Colors.lime,
}) => (
  <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    {/* Outer rounded pin looping down diagonally to form the 'R' / location marker */}
    <Path
      d="M50 8C27.9 8 10 25.9 10 48V88C10 91.5 14 93.4 16.8 91.2L44.5 69.5C46.3 69.8 48.1 70 50 70C72.1 70 90 52.1 90 30C90 17.9 72.1 8 50 8Z"
      fill={color}
      opacity={0}
    />
    {/* Upper pin body + diagonal leg */}
    <Path
      d="M46 10C26.1 10 10 26.1 10 46V86L66.8 53.2C73.9 47.7 78 39 78 29.5C78 18.7 64.2 10 46 10Z"
      fill={color}
    />
    {/* Clean diagonal slice + bottom-right triangle foot matching the attached logo */}
    <Path d="M40 76L62 63.5L88 86H31L40 76Z" fill={color} />
    {/* Center hole */}
    <Circle cx="44" cy="40" r="14.5" fill={Colors.white} />
  </Svg>
);

export const MvitCrestBadge: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <Path
      d="M18 3L5 8V17.5C5 25.2 10.6 31.3 18 33.5C25.4 31.3 31 25.2 31 17.5V8L18 3Z"
      fill="#3B2F1E"
      stroke="#B89B5E"
      strokeWidth="2"
    />
    <Path
      d="M18 6.5L8.5 10.3V17.2C8.5 23.1 12.6 27.9 18 29.8C23.4 27.9 27.5 23.1 27.5 17.2V10.3L18 6.5Z"
      fill="#F5EEDB"
    />
    <Path d="M18 10V26" stroke="#8B6F36" strokeWidth="2" />
    <Path d="M11 16H25" stroke="#8B6F36" strokeWidth="2" />
    <Circle cx="18" cy="16" r="3" fill="#227A43" />
  </Svg>
);

/**
 * Decorative footer strip for Screen 3 (Official Route Boards):
 * RideMap lime logo + speed stripes + illustrated yellow campus bus.
 */
export const OfficialBoardBusStrip: React.FC = () => (
  <View style={stripStyles.row}>
    <View style={stripStyles.brandBlock}>
      {/* Lime speed streaks */}
      <Svg width={118} height={38} viewBox="0 0 118 38" fill="none">
        <Path d="M0 32H48L56 26H0V32Z" fill={Colors.lime} opacity={0.45} />
        <Path d="M0 37H78L86 32H0V37Z" fill={Colors.lime} />
        <Path d="M18 26H68L72 22H22L18 26Z" fill={Colors.limeDeep} opacity={0.65} />
        <Path d="M84 22H106" stroke={Colors.lime} strokeWidth="2" strokeDasharray="4 3" />
        {/* Pin icon */}
        <G transform="translate(8, 1)">
          <Path
            d="M11 1C6.2 1 2.5 4.8 2.5 9.5V19L15.8 11.4C17.4 10 18.5 8 18.5 5.8C18.5 3.1 15.1 1 11 1Z"
            fill={Colors.lime}
          />
          <Path d="M9 17L14.5 14L20.5 19H7.5L9 17Z" fill={Colors.lime} />
          <Circle cx="10.6" cy="8.2" r="3.4" fill={Colors.white} />
        </G>
      </Svg>
      <Text style={stripStyles.wordmark}>RIDEMAP</Text>
    </View>

    {/* Illustrated Yellow Campus Bus */}
    <Svg width={116} height={38} viewBox="0 0 116 38" fill="none">
      {/* Ground shadow */}
      <Rect x="4" y="33" width="108" height="3" rx="1.5" fill="#DCE2E8" />
      {/* Main bus body */}
      <Rect x="4" y="6" width="106" height="25" rx="4" fill={Colors.busYellow} stroke="#6E5A15" strokeWidth="1" />
      {/* Roof stripe */}
      <Rect x="4" y="6" width="106" height="4" rx="2" fill="#FDE047" />
      {/* Lower body dark trim */}
      <Rect x="4" y="23" width="106" height="4" fill="#334155" />
      {/* Lime accent stripe */}
      <Rect x="4" y="21" width="106" height="2" fill={Colors.lime} />
      {/* Windows */}
      {[10, 22, 34, 46, 58, 70, 82, 94].map((x, idx) => (
        <Rect
          key={idx}
          x={x}
          y={11}
          width={idx === 7 ? 12 : 9.5}
          height={8.5}
          rx={1.5}
          fill="#263445"
        />
      ))}
      {/* Door highlight */}
      <Rect x="98" y="11" width="7" height="17" rx="1" fill="#1F2937" opacity={0.45} />
      {/* Headlight */}
      <Polygon points="4,24 8,24 8,28 4,28" fill="#FEF08A" />
      {/* Wheels */}
      <Circle cx="24" cy="31" r="5.2" fill="#1E293B" />
      <Circle cx="24" cy="31" r="2.2" fill="#94A3B8" />
      <Circle cx="86" cy="31" r="5.2" fill="#1E293B" />
      <Circle cx="86" cy="31" r="2.2" fill="#94A3B8" />
    </Svg>
  </View>
);

const stripStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flex: 1,
    justifyContent: 'space-between',
    marginRight: 8,
  },
  brandBlock: {
    position: 'relative',
    justifyContent: 'flex-end',
  },
  wordmark: {
    position: 'absolute',
    left: 33,
    top: 4,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
    color: Colors.textPrimary,
  },
});
