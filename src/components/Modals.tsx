import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
  TextInput,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ALL_STOPS, INCHARGE_CONTACTS } from '../data/buses';
import { Colors, Fonts, Radius, Shadows } from '../theme/colors';
import { useRideMap } from '../context/RideMapContext';

export const RideMapModals: React.FC = () => {
  const {
    contactsModalVisible,
    setContactsModalVisible,
    commuteModalVisible,
    setCommuteModalVisible,
    feedbackModalVisible,
    setFeedbackModalVisible,
    buses,
    pinnedBusId,
    pinBus,
    myStop,
    setMyStop,
    showToast,
    theme,
  } = useRideMap();

  const [feedbackText, setFeedbackText] = useState('');

  return (
    <>
      {/* Bus Incharge Contacts Modal */}
      <Modal
        visible={contactsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setContactsModalVisible(false)}
      >
        <View style={styles.backdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.white }]}>
            <View style={[styles.handle, { backgroundColor: theme.borderStrong }]} />
            <View style={styles.sheetHeader}>
              <View>
                <Text style={[styles.sheetTitle, { color: theme.textPrimary }]}>Bus Incharge Contacts</Text>
                <Text style={[styles.sheetSub, { color: theme.textTertiary }]}>Emergency & route coordinators</Text>
              </View>
              <TouchableOpacity
                onPress={() => setContactsModalVisible(false)}
                style={[styles.closeBtn, { backgroundColor: theme.surfaceMuted }]}
              >
                <Ionicons name="close" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {INCHARGE_CONTACTS.map((c) => (
                <View key={c.id} style={[styles.contactCard, { backgroundColor: theme.white, borderColor: theme.border }]}>
                  <View style={[styles.contactIcon, { backgroundColor: theme.mintBg }]}>
                    <Ionicons name="call" size={18} color={theme.emeraldText} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.contactName, { color: theme.textPrimary }]}>{c.name}</Text>
                    <Text style={[styles.contactRole, { color: theme.emeraldText }]}>{c.role}</Text>
                    <Text style={[styles.contactArea, { color: theme.textTertiary }]}>{c.area}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.callBtn}
                    onPress={() => {
                      Linking.openURL(`tel:${c.phone.replace(/\s+/g, '')}`).catch(() => {});
                      showToast(`Dialing ${c.name}...`);
                    }}
                  >
                    <Ionicons name="call-outline" size={15} color={Colors.textPrimary} />
                    <Text style={styles.callBtnText}>Call</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Edit Commute / Preferred Stopping Point Modal */}
      <Modal
        visible={commuteModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCommuteModalVisible(false)}
      >
        <View style={styles.backdrop}>
          <View style={[styles.sheet, { maxHeight: '78%', backgroundColor: theme.white }]}>
            <View style={[styles.handle, { backgroundColor: theme.borderStrong }]} />
            <View style={styles.sheetHeader}>
              <View>
                <Text style={[styles.sheetTitle, { color: theme.textPrimary }]}>My Commute Settings</Text>
                <Text style={[styles.sheetSub, { color: theme.textTertiary }]}>Pick your pinned bus & preferred stop</Text>
              </View>
              <TouchableOpacity
                onPress={() => setCommuteModalVisible(false)}
                style={[styles.closeBtn, { backgroundColor: theme.surfaceMuted }]}
              >
                <Ionicons name="close" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionLabel}>PREFERRED STOPPING POINT</Text>
              <View style={styles.stopChipsWrap}>
                {ALL_STOPS.map((stop) => {
                  const active = stop === myStop;
                  return (
                    <TouchableOpacity
                      key={stop}
                      onPress={() => setMyStop(stop)}
                      style={[styles.stopChip, active && styles.stopChipActive]}
                    >
                      <Text style={[styles.stopChipText, active && styles.stopChipTextActive]}>
                        {stop}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.sectionLabel, { marginTop: 18 }]}>PINNED BUS</Text>
              {buses.slice(0, 8).map((b) => {
                const pinned = b.id === pinnedBusId;
                return (
                  <TouchableOpacity
                    key={b.id}
                    onPress={() => {
                      pinBus(b.id);
                      setCommuteModalVisible(false);
                    }}
                    style={[styles.busOption, pinned && styles.busOptionActive]}
                  >
                    <MaterialCommunityIcons
                      name="bus"
                      size={20}
                      color={pinned ? Colors.emeraldDark : Colors.textSecondary}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.contactName}>
                        {b.label} • {b.routeName}
                      </Text>
                      <Text style={styles.contactArea}>{b.plate}</Text>
                    </View>
                    {pinned && (
                      <View style={styles.pinnedTag}>
                        <Ionicons name="star" size={11} color={Colors.emeraldText} />
                        <Text style={styles.pinnedTagText}>Pinned</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Support & Feedback Modal */}
      <Modal
        visible={feedbackModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFeedbackModalVisible(false)}
      >
        <View style={styles.backdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.white }]}>
            <View style={[styles.handle, { backgroundColor: theme.borderStrong }]} />
            <View style={styles.sheetHeader}>
              <View>
                <Text style={[styles.sheetTitle, { color: theme.textPrimary }]}>Support & Feedback</Text>
                <Text style={[styles.sheetSub, { color: theme.textTertiary }]}>Report a bus delay, wrong stop, or issue</Text>
              </View>
              <TouchableOpacity
                onPress={() => setFeedbackModalVisible(false)}
                style={[styles.closeBtn, { backgroundColor: theme.surfaceMuted }]}
              >
                <Ionicons name="close" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                },
              ]}
              multiline
              placeholder="Describe the bus number, stop, or delay issue..."
              placeholderTextColor={theme.textMuted}
              value={feedbackText}
              onChangeText={setFeedbackText}
              textAlignVertical="top"
            />
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={() => {
                setFeedbackText('');
                setFeedbackModalVisible(false);
                showToast('Report sent to MVIT Transport Office');
              }}
            >
              <Ionicons name="send" size={16} color={Colors.textPrimary} />
              <Text style={styles.submitBtnText}>Submit Report</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.36)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 28,
    maxHeight: '70%',
    ...Shadows.sheet,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderStrong,
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sheetTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 19,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  sheetSub: {
    fontFamily: Fonts.regular,
    fontSize: 13.5,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
    backgroundColor: Colors.white,
  },
  contactIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.mintBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  contactRole: {
    fontSize: 12,
    color: Colors.emeraldText,
    fontWeight: '600',
    marginTop: 1,
  },
  contactArea: {
    fontSize: 11.5,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.lime,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  callBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  stopChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stopChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stopChipActive: {
    backgroundColor: Colors.lime,
    borderColor: Colors.lime,
  },
  stopChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  stopChipTextActive: {
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  busOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
  },
  busOptionActive: {
    backgroundColor: Colors.mintBg,
    borderColor: Colors.mintBorder,
  },
  pinnedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.mintBadgeBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  pinnedTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.emeraldText,
  },
  textArea: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    padding: 12,
    minHeight: 110,
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 14,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.lime,
    paddingVertical: 13,
    borderRadius: Radius.md,
  },
  submitBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
});
