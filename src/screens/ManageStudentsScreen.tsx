// src/screens/ManageStudentsScreen.tsx
import React, { useEffect, useState } from 'react';
import { 
  View, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Dimensions, ScrollView 
} from 'react-native';
import { 
  Searchbar, Avatar, Text, IconButton, Chip 
} from 'react-native-paper';
import { getAllStudents } from '../services/userService';
import { UserProfile } from '../types';
import { COLORS } from '../constants/colors';

const { width } = Dimensions.get('window');

// Friendly Pastel Palette for BVET environment
const CARD_COLORS = [
  '#FEF3C7', // Pastel Yellow
  '#D1FAE5', // Pastel Green
  '#DBEAFE', // Pastel Blue
  '#FCE7F3', // Pastel Pink
  '#E0E7FF', // Pastel Indigo
];

export default function ManageStudentsScreen({ navigation }: any) {
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadStudents();
    });
    return unsubscribe;
  }, [navigation]);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const data = await getAllStudents();
      setStudents(data);
      // Initial filter application
      applyFilters(searchQuery, activeFilter, data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    applyFilters(query, activeFilter, students);
  };

  const onFilterChange = (filter: string) => {
    setActiveFilter(filter);
    applyFilters(searchQuery, filter, students);
  };

  //FILTER
  const applyFilters = (query: string, filter: string, data: UserProfile[]) => {
    let result = data;

    // 1. Filter by Text (Name or ID)
    if (query) {
      result = result.filter(item => {
        const nameMatch = item.fullName?.toUpperCase().includes(query.toUpperCase());
        const idMatch = item.studentId?.toUpperCase().includes(query.toUpperCase());
        return nameMatch || idMatch;
      });
    }

    // 2. Filter by Category (Gender)
    if (filter === 'Boys') {
      result = result.filter(item => item.gender === 'Male');
    } else if (filter === 'Girls') {
      result = result.filter(item => item.gender === 'Female');
    }
    // Note: You can add 'S7'/'S8' logic here if you add 'classId' to the UserProfile later

    setFilteredStudents(result);
  };

  // Helper to calculate age from DOB (DD/MM/YYYY)
  const getAge = (dobString?: string) => {
    if (!dobString) return 'N/A';
    try {
      const [day, month, year] = dobString.split('/');
      const birthDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      const ageDifMs = Date.now() - birthDate.getTime();
      const ageDate = new Date(ageDifMs);
      return Math.abs(ageDate.getUTCFullYear() - 1970) + ' yrs';
    } catch (e) {
      return 'N/A';
    }
  };

  const renderItem = ({ item, index }: { item: UserProfile, index: number }) => {
    const initials = item.fullName 
      ? item.fullName.split(' ').map((n) => n[0]).join('').substring(0, 2) 
      : 'ST';
    
    // Deterministic color assignment based on index
    const cardColor = CARD_COLORS[index % CARD_COLORS.length];
    const age = getAge(item.dob);

    return (
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: cardColor }]}
        onPress={() => navigation.navigate('EditStudent', { student: item })}
        activeOpacity={0.9}
      >
        {/* Edit Action */}
        <View style={styles.cardHeader}>
          <TouchableOpacity style={styles.iconCircle} onPress={() => navigation.navigate('EditStudent', { student: item })}>
             <IconButton icon="pencil" size={14} iconColor={COLORS.primary} style={{ margin: 0 }} />
          </TouchableOpacity>
        </View>

        {/* Central Avatar */}
        <View style={styles.avatarContainer}>
           <Avatar.Text 
              size={64} 
              label={initials} 
              style={{ backgroundColor: 'rgba(255,255,255,0.5)' }} 
              color={COLORS.text}
              labelStyle={{ fontWeight: 'bold' }}
            />
        </View>

        {/* Student Info */}
        <View style={styles.cardInfo}>
          <Text variant="titleMedium" style={styles.nameText} numberOfLines={1}>
            {item.fullName}
          </Text>
          
          {/* Info Chips Row */}
          <View style={styles.chipsContainer}>
            {/* ID Chip */}
            <View style={styles.miniChip}>
              <Text style={styles.miniChipText}>{item.studentId || 'No ID'}</Text>
            </View>
            
            {/* Age/Gender Chip */}
            <View style={[styles.miniChip, { backgroundColor: COLORS.primary }]}>
               <Text style={[styles.miniChipText, { color: 'white' }]}>
                 {age} {item.gender ? `• ${item.gender[0]}` : ''}
               </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Fixed Header Section */}
      <View style={styles.headerSection}>
        <Searchbar
          placeholder="Check student..."
          onChangeText={onChangeSearch}
          value={searchQuery}
          style={styles.searchBar}
          inputStyle={{ minHeight: 0 }}
          elevation={0}
          iconColor={COLORS.textLight}
        />

        {/* Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={{ paddingRight: 20 }}>
          {['All', 'Boys', 'Girls'].map((filter) => (
             <TouchableOpacity 
                key={filter} 
                onPress={() => onFilterChange(filter)}
                style={[
                  styles.filterChip, 
                  activeFilter === filter && styles.activeFilterChip
                ]}
             >
               <Text style={[
                 styles.filterText, 
                 activeFilter === filter && styles.activeFilterText
               ]}>
                 {filter}
               </Text>
             </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Grid Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredStudents}
          keyExtractor={(item) => item.uid}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: COLORS.textLight }}>No students found.</Text>
            </View>
          }
        />
      )}
    </View>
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
    marginBottom: 16,
  },

  filterRow: { flexDirection: 'row' },
  filterChip: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 10,
  },
  activeFilterChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: { fontWeight: '600', color: COLORS.textLight },
  activeFilterText: { color: 'white' },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  
  // Card Styles
  card: {
    width: (width - 40) / 2, 
    borderRadius: 24, 
    padding: 16,
    marginBottom: 16,
    minHeight: 170,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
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
    marginVertical: 10,
  },
  cardInfo: {
    alignItems: 'center',
  },
  nameText: {
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 6,
    color: '#1F2937'
  },
  
  chipsContainer: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'center'
  },
  miniChip: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  miniChipText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#334155'
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
});