// src/screens/ManageParentsScreen.tsx
import React, { useEffect, useState } from 'react';
import { 
  View, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Dimensions, Linking, Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Searchbar, Avatar, Text, IconButton, Chip 
} from 'react-native-paper';
import { getAllParents } from '../services/userService';
import { UserProfile } from '../types';
import { COLORS } from '../constants/colors';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// 🎨 Custom "Warm Family" Palette 
// Designed to feel supportive and warm, avoiding corporate coldness
const PARENT_COLORS = [
  '#FEF3C7', // Soft Amber
  '#FFF7ED', // Orange White
  '#FFEDD5', // Muted Orange
  '#FEF9C3', // Pale Yellow
];

export default function ManageParentsScreen({ navigation }: any) {
  const [parents, setParents] = useState<UserProfile[]>([]);
  const [filteredParents, setFilteredParents] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadParents();
    });
    return unsubscribe;
  }, [navigation]);

  const loadParents = async () => {
    setLoading(true);
    try {
      const data = await getAllParents();
      setParents(data);
      setFilteredParents(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Human Touch: Filter logic that feels responsive 
  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    if (query) {
      const newData = parents.filter(item => {
        const nameMatch = item.fullName?.toUpperCase().includes(query.toUpperCase());
        const emailMatch = item.email.toLowerCase().includes(query.toLowerCase());
        return nameMatch || emailMatch;
      });
      setFilteredParents(newData);
    } else {
      setFilteredParents(parents);
    }
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleLinkCheck = (parent: UserProfile) => {
    if (parent.linkedStudentEmail) {
      Alert.alert("Family Link", `This parent is linked to student account:\n${parent.linkedStudentEmail}`);
    } else {
      Alert.alert("No Link", "This parent has not been linked to a student yet. Edit profile to add a link.");
    }
  };

  const renderItem = ({ item, index }: { item: UserProfile, index: number }) => {
    const initials = item.fullName 
      ? item.fullName.split(' ').map((n) => n[0]).join('').substring(0, 2) 
      : 'PT';
    
    // Rotate through our custom warm palette
    const cardColor = PARENT_COLORS[index % PARENT_COLORS.length];
    const isLinked = !!item.linkedStudentEmail;

    return (
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: cardColor }]}
        onPress={() => navigation.navigate('EditParent', { parent: item })} // You can reuse EditStudent or make EditParent
        activeOpacity={0.9}
      >
        {/* Top Row: Actions */}
        <View style={styles.cardHeader}>
          <TouchableOpacity style={styles.iconCircle} onPress={() => handleEmail(item.email)}>
             <MaterialCommunityIcons name="email-outline" size={16} color="#B45309" />
          </TouchableOpacity>
          
          {/* Contextual Status Indicator  */}
          {isLinked ? (
            <View style={[styles.statusDot, { backgroundColor: '#16A34A' }]} />
          ) : (
            <View style={[styles.statusDot, { backgroundColor: '#DC2626' }]} />
          )}
        </View>

        {/* Center: Identity */}
        <View style={styles.avatarContainer}>
           <Avatar.Text 
              size={60} 
              label={initials} 
              style={{ backgroundColor: 'rgba(255,255,255,0.7)' }} 
              color="#9A3412"
              labelStyle={{ fontWeight: 'bold' }}
            />
        </View>

        {/* Bottom: Info & Link Status */}
        <View style={styles.cardInfo}>
          <Text variant="titleMedium" style={styles.nameText} numberOfLines={1}>
            {item.fullName}
          </Text>
          
          {/* Custom Component: Link Badge */}
          <TouchableOpacity 
            style={[
              styles.linkBadge, 
              isLinked ? styles.linkBadgeActive : styles.linkBadgeInactive
            ]}
            onPress={() => handleLinkCheck(item)}
          >
            <MaterialCommunityIcons 
              name={isLinked ? "link-variant" : "link-variant-off"} 
              size={12} 
              color={isLinked ? "#15803D" : "#991B1B"} 
            />
            <Text style={[
              styles.linkText, 
              { color: isLinked ? "#15803D" : "#991B1B" }
            ]}>
              {isLinked ? "Linked" : "No Student"}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Search */}
      <View style={styles.headerSection}>
        <Searchbar
          placeholder="Find Parent..."
          onChangeText={onChangeSearch}
          value={searchQuery}
          style={styles.searchBar}
          inputStyle={{ minHeight: 0 }}
          elevation={0}
          iconColor={COLORS.textLight}
        />
      </View>

      {/* Grid Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#F59E0B" />
        </View>
      ) : (
        <FlatList
          data={filteredParents}
          keyExtractor={(item) => item.uid}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Avatar.Icon size={64} icon="human-male-female" style={{ backgroundColor: '#FFF7ED' }} color="#FDBA74" />
              <Text style={{ marginTop: 16, color: COLORS.textLight, textAlign: 'center' }}>
                No parents found.{'\n'}Invite them to register.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  
  headerSection: {
    paddingTop: 16,
    paddingBottom: 10,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
  },
  
  searchBar: {
    backgroundColor: 'white',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    height: 50,
    marginBottom: 8,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    paddingTop: 10
  },
  
  // Custom Card Design 
  card: {
    width: (width - 40) / 2, 
    borderRadius: 24, 
    padding: 14,
    marginBottom: 16,
    minHeight: 170,
    justifyContent: 'space-between',
    // Slight organic shadow for depth
    shadowColor: "#F59E0B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between', 
    alignItems: 'center'
  },
  
  iconCircle: {
    width: 32, height: 32, 
    borderRadius: 16, 
    backgroundColor: 'rgba(255,255,255,0.6)', 
    justifyContent: 'center', 
    alignItems: 'center'
  },
  
  statusDot: {
    width: 10, height: 10, borderRadius: 5,
    borderWidth: 1.5, borderColor: 'white'
  },

  avatarContainer: {
    alignItems: 'center',
    marginVertical: 4,
  },
  
  cardInfo: {
    alignItems: 'center',
  },
  
  nameText: {
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 6,
    color: '#78350F', // Dark amber text
    textAlign: 'center'
  },
  
  // Custom Badge Component
  linkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4
  },
  linkBadgeActive: {
    backgroundColor: '#DCFCE7', // Light green bg
  },
  linkBadgeInactive: {
    backgroundColor: '#FEE2E2', // Light red bg
  },
  linkText: {
    fontSize: 11,
    fontWeight: '700',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
});