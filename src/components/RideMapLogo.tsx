import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, G, Polygon } from 'react-native-svg';
import { Colors } from '../theme/colors';

/**
 * Exact vector recreation of the user's attached RideMap pin/R emblem.
 */
export const RideMapPinMark: React.FC<{
  size?: number;
  color?: string;
  cutoutColor?: string;
}> = ({
  size = 26,
  color = Colors.lime,
  cutoutColor = Colors.white,
}) => (
  <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    {/* Upper rounded pin body + diagonal cut */}
    <Path
      d="M46 10C26.1 10 10 26.1 10 46V86L66.8 53.2C73.9 47.7 78 39 78 29.5C78 18.7 64.2 10 46 10Z"
      fill={color}
    />
    {/* Bottom-right triangle foot matching attached RideMap logo */}
    <Path d="M40 76L62 63.5L88 86H31L40 76Z" fill={color} />
    {/* Center hole */}
    <Circle cx="44" cy="40" r="14.5" fill={cutoutColor} />
  </Svg>
);

/**
 * Exact vector recreation of the attached RIDEMAP futuristic geometric wordmark
 * ("RIDE" in lime, "MAP" in high-contrast dark/white).
 */
export const RideMapWordmark: React.FC<{
  darkTextColor?: string;
  fontSize?: number;
}> = ({ darkTextColor = Colors.textPrimary, fontSize = 19.5 }) => {
  const height = Math.round(fontSize * 1.15);
  const width = Math.round(height * 4.8);
  return (
    <Svg width={width} height={height} viewBox="0 0 240 46" fill="none">
      {/* R */}
      <Path
        d="M4 38V10H24C30.5 10 34 13.5 34 19C34 24 30.5 27 24.5 27.5L35 38H25L15.5 28H12V38H4ZM12 21.5H23C25.5 21.5 26.8 20.5 26.8 18.8C26.8 17 25.5 16 23 16H12V21.5Z"
        fill={Colors.lime}
      />
      {/* I */}
      <Rect x="41" y="10" width="7.5" height="28" rx="1.5" fill={Colors.lime} />
      {/* D */}
      <Path
        d="M56 10H73C83.5 10 89 15.5 89 24C89 32.5 83.5 38 73 38H56V10ZM63.8 16.5V31.5H72.5C78.2 31.5 81.2 28.8 81.2 24C81.2 19.2 78.2 16.5 72.5 16.5H63.8Z"
        fill={Colors.lime}
      />
      {/* E (rounded geometric E matching logo) */}
      <Path
        d="M123 16.5H106C103.5 16.5 102 17.8 102 19.6C102 21.2 103.5 22.3 106 22.3H119V28H106C103.5 28 102 29.1 102 30.7C102 32.4 103.5 33.5 106 33.5H123V38.5H104.5C97.5 38.5 94 35.2 94 30.6C94 27.6 95.8 25.5 98.4 24.4C95.8 23.3 94 21.2 94 18.2C94 13.6 97.5 10 104.5 10H123V16.5Z"
        fill={Colors.lime}
      />
      {/* M */}
      <Path
        d="M130 38V13.5C130 10.8 132.2 9.5 135 9.5C137.4 9.5 139.2 10.8 140.4 13.4L147.5 28.5L154.6 13.4C155.8 10.8 157.6 9.5 160 9.5C162.8 9.5 165 10.8 165 13.5V38H157.5V22L151.2 35.2C150.3 37.1 149.1 38 147.5 38C145.9 38 144.7 37.1 143.8 35.2L137.5 22V38H130Z"
        fill={darkTextColor}
      />
      {/* A */}
      <Path
        d="M170 38L182.2 12.2C183.3 10 185 9.2 187.5 9.2C190 9.2 191.7 10 192.8 12.2L205 38H196.8L194.2 32.2H180.8L178.2 38H170ZM183.5 26H191.5L187.5 17.2L183.5 26Z"
        fill={darkTextColor}
      />
      {/* P */}
      <Path
        d="M210 38V10H228.5C235.2 10 239 13.8 239 19.6C239 25.4 235.2 29.2 228.5 29.2H217.8V38H210ZM217.8 22.8H227.5C230.2 22.8 231.5 21.6 231.5 19.6C231.5 17.6 230.2 16.4 227.5 16.4H217.8V22.8Z"
        fill={darkTextColor}
      />
    </Svg>
  );
};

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
 * Decorative footer strip for Official Route Boards:
 * RideMap lime logo + speed stripes + illustrated yellow campus bus.
 */
export const OfficialBoardBusStrip: React.FC = () => (
  <View style={stripStyles.row}>
    <View style={stripStyles.brandBlock}>
      <Svg width={118} height={38} viewBox="0 0 118 38" fill="none">
        <Path d="M0 32H48L56 26H0V32Z" fill={Colors.lime} opacity={0.45} />
        <Path d="M0 37H78L86 32H0V37Z" fill={Colors.lime} />
        <Path d="M18 26H68L72 22H22L18 26Z" fill={Colors.limeDeep} opacity={0.65} />
        <Path d="M84 22H106" stroke={Colors.lime} strokeWidth="2" strokeDasharray="4 3" />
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

    <Svg width={116} height={38} viewBox="0 0 116 38" fill="none">
      <Rect x="4" y="33" width="108" height="3" rx="1.5" fill="#DCE2E8" />
      <Rect x="4" y="6" width="106" height="25" rx="4" fill={Colors.busYellow} stroke="#6E5A15" strokeWidth="1" />
      <Rect x="4" y="6" width="106" height="4" rx="2" fill="#FDE047" />
      <Rect x="4" y="23" width="106" height="4" fill="#334155" />
      <Rect x="4" y="21" width="106" height="2" fill={Colors.lime} />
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
      <Rect x="98" y="11" width="7" height="17" rx="1" fill="#1F2937" opacity={0.45} />
      <Polygon points="4,24 8,24 8,28 4,28" fill="#FEF08A" />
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
