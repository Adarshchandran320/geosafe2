// src/screens/ManageTeachersScreen.tsx
import React, { useEffect, useState } from 'react';
import { 
  View, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Dimensions, Linking 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Searchbar, Avatar, Text, IconButton, Surface 
} from 'react-native-paper';
import { getAllTeachers } from '../services/userService';
import { UserProfile } from '../types';
import { COLORS } from '../constants/colors';

const { width } = Dimensions.get('window');

// Teacher Palette: Professional Greens & Teals
const TEACHER_COLORS = [
  '#D1FAE5', // Mint Green
  '#CCFBF1', // Teal
  '#E0F2FE', // Sky Blue
  '#DCFCE7', // Emerald Light
];

export default function ManageTeachersScreen({ navigation }: any) {
  const [teachers, setTeachers] = useState<UserProfile[]>([]);
  const [filteredTeachers, setFilteredTeachers] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Reload when screen gains focus
    const unsubscribe = navigation.addListener('focus', () => {
      loadTeachers();
    });
    return unsubscribe;
  }, [navigation]);

  const loadTeachers = async () => {
    setLoading(true);
    try {
      const data = await getAllTeachers();
      setTeachers(data);
      setFilteredTeachers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    if (query) {
      const newData = teachers.filter(item => {
        const itemData = item.fullName ? item.fullName.toUpperCase() : ''.toUpperCase();
        return itemData.indexOf(query.toUpperCase()) > -1 || item.email.toLowerCase().includes(query.toLowerCase());
      });
      setFilteredTeachers(newData);
    } else {
      setFilteredTeachers(teachers);
    }
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const renderItem = ({ item, index }: { item: UserProfile, index: number }) => {
    const initials = item.fullName 
      ? item.fullName.split(' ').map((n) => n[0]).join('').substring(0, 2) 
      : 'TR';
    
    const cardColor = TEACHER_COLORS[index % TEACHER_COLORS.length];

    return (
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: cardColor }]}
        onPress={() => navigation.navigate('EditTeacher', { teacher: item })} // Assuming you'll build EditTeacher later
        activeOpacity={0.9}
      >
        {/* Header Actions */}
        <View style={styles.cardHeader}>
          {/* Edit Button */}
          <TouchableOpacity 
            style={styles.iconCircle} 
            onPress={() => navigation.navigate('EditTeacher', { teacher: item })}
          >
             <IconButton icon="pencil" size={14} iconColor={COLORS.primary} style={{ margin: 0 }} />
          </TouchableOpacity>

          {/* Quick Mail Button */}
          <TouchableOpacity 
            style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.9)' }]} 
            onPress={() => handleEmail(item.email)}
          >
             <IconButton icon="email" size={14} iconColor="#059669" style={{ margin: 0 }} />
          </TouchableOpacity>
        </View>

        {/* Avatar */}
        <View style={styles.avatarContainer}>
           <Avatar.Text 
              size={64} 
              label={initials} 
              style={{ backgroundColor: 'rgba(255,255,255,0.6)' }} 
              color="#065F46" // Dark Green Text
              labelStyle={{ fontWeight: 'bold' }}
            />
        </View>

        {/* Teacher Info */}
        <View style={styles.cardInfo}>
          <Text variant="titleMedium" style={styles.nameText} numberOfLines={1}>
            {item.fullName}
          </Text>
          <Text variant="bodySmall" style={styles.emailText} numberOfLines={1}>
            {item.email}
          </Text>
          
          {/* Role Badge */}
          <View style={styles.badge}>
            <Text style={styles.badgeText}>FACULTY</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Section */}
      <View style={styles.headerSection}>
        <Searchbar
          placeholder="Search Faculty..."
          onChangeText={onChangeSearch}
          value={searchQuery}
          style={styles.searchBar}
          inputStyle={{ minHeight: 0 }}
          elevation={0}
          iconColor={COLORS.textLight}
        />
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredTeachers}
          keyExtractor={(item) => item.uid}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          ListEmptyComponent={
            <View style={styles.center}>
               <Avatar.Icon size={64} icon="human-off" style={{ backgroundColor: '#F1F5F9' }} color={COLORS.textLight} />
              <Text style={{ marginTop:16, color: COLORS.textLight }}>No teachers found.</Text>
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
  
  // Card Styles
  card: {
    width: (width - 40) / 2, 
    borderRadius: 24, 
    padding: 16,
    marginBottom: 16,
    minHeight: 180,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between', // Spreads Edit and Mail buttons apart
  },
  iconCircle: {
    width: 28, height: 28, 
    borderRadius: 14, 
    backgroundColor: 'rgba(255,255,255,0.6)', 
    justifyContent: 'center', 
    alignItems: 'center'
  },
  avatarContainer: {
    alignItems: 'center',
    marginVertical: 6,
  },
  cardInfo: {
    alignItems: 'center',
  },
  nameText: {
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 2,
    color: '#064E3B' // Dark green text
  },
  emailText: {
    fontSize: 11,
    color: '#065F46',
    opacity: 0.8,
    marginBottom: 8,
  },
  
  badge: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#059669',
    letterSpacing: 0.5
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
});