import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ReceiptDetailScreen({ navigation, route }) {
  const { receipt, imageUri } = route.params || {};
  const [isEditing, setIsEditing] = useState(!receipt);
  const [formData, setFormData] = useState({
    merchant: receipt?.merchant || '',
    amount: receipt?.amount || '',
    date: receipt?.date || new Date().toISOString().split('T')[0],
    category: receipt?.category || 'Food & Beverage',
    description: receipt?.description || '',
  });

  const categories = [
    'Food & Beverage',
    'Transportation',
    'Groceries',
    'Entertainment',
    'Shopping',
    'Bills & Utilities',
    'Healthcare',
    'Other',
  ];

  useEffect(() => {
    if (imageUri) {
      // If we have an image URI, this is from camera capture
      // OCR processing would happen here in a real app
      setIsEditing(true);
    }
  }, [imageUri]);

  const saveReceipt = async () => {
    try {
      if (!formData.merchant.trim() || !formData.amount.trim()) {
        Alert.alert('Error', 'Please fill in merchant and amount');
        return;
      }

      const savedReceipts = await AsyncStorage.getItem('receipts');
      let receipts = savedReceipts ? JSON.parse(savedReceipts) : [];

      const newReceipt = {
        id: receipt?.id || Date.now().toString(),
        ...formData,
        imageUri: imageUri || receipt?.imageUri,
      };

      if (receipt) {
        // Update existing receipt
        const index = receipts.findIndex(r => r.id === receipt.id);
        if (index !== -1) {
          receipts[index] = newReceipt;
        }
      } else {
        // Add new receipt
        receipts.unshift(newReceipt);
      }

      await AsyncStorage.setItem('receipts', JSON.stringify(receipts));
      Alert.alert(
        'Success',
        receipt ? 'Receipt updated successfully' : 'Receipt saved successfully',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save receipt: ' + error.message);
    }
  };

  const deleteReceipt = async () => {
    if (!receipt) return;

    try {
      const savedReceipts = await AsyncStorage.getItem('receipts');
      let receipts = savedReceipts ? JSON.parse(savedReceipts) : [];
      receipts = receipts.filter(r => r.id !== receipt.id);

      await AsyncStorage.setItem('receipts', JSON.stringify(receipts));
      Alert.alert('Success', 'Receipt deleted successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to delete receipt: ' + error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {isEditing ? 'Add Receipt' : 'Receipt Details'}
        </Text>
      </View>

      {imageUri && (
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.receiptImage} />
          <Text style={styles.imageCaption}>📸 Captured Receipt</Text>
        </View>
      )}

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Merchant/Store</Text>
          <TextInput
            style={styles.input}
            value={formData.merchant}
            onChangeText={(text) => setFormData({ ...formData, merchant: text })}
            placeholder="Enter merchant name"
            editable={isEditing}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Amount</Text>
          <TextInput
            style={styles.input}
            value={formData.amount}
            onChangeText={(text) => setFormData({ ...formData, amount: text })}
            placeholder="Enter amount (e.g., RM 25.50)"
            editable={isEditing}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.input}
            value={formData.date}
            onChangeText={(text) => setFormData({ ...formData, date: text })}
            placeholder="YYYY-MM-DD"
            editable={isEditing}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Category</Text>
          {isEditing ? (
            <View style={styles.categoryContainer}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryOption,
                    formData.category === category && styles.categorySelected,
                  ]}
                  onPress={() => setFormData({ ...formData, category })}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      formData.category === category && styles.categoryTextSelected,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.categoryDisplay}>
              <Text style={styles.categoryDisplayText}>{formData.category}</Text>
            </View>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.description}
            onChangeText={(text) => setFormData({ ...formData, description: text })}
            placeholder="Add notes about this receipt"
            multiline
            numberOfLines={3}
            editable={isEditing}
          />
        </View>
      </View>

      <View style={styles.buttonContainer}>
        {isEditing ? (
          <TouchableOpacity style={styles.saveButton} onPress={saveReceipt}>
            <Text style={styles.saveButtonText}>💾 Save Receipt</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setIsEditing(true)}
          >
            <Text style={styles.editButtonText}>✏️ Edit Receipt</Text>
          </TouchableOpacity>
        )}

        {!isEditing && receipt && (
          <TouchableOpacity style={styles.deleteButton} onPress={deleteReceipt}>
            <Text style={styles.deleteButtonText}>🗑️ Delete Receipt</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  imageContainer: {
    alignItems: 'center',
    padding: 20,
  },
  receiptImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 10,
  },
  imageCaption: {
    fontSize: 14,
    color: '#64748b',
    fontStyle: 'italic',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#374151',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryOption: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    margin: 4,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  categorySelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  categoryText: {
    fontSize: 14,
    color: '#374151',
  },
  categoryTextSelected: {
    color: '#ffffff',
  },
  categoryDisplay: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  categoryDisplayText: {
    fontSize: 14,
    color: '#0369a1',
    fontWeight: '600',
  },
  buttonContainer: {
    padding: 20,
    gap: 12,
  },
  saveButton: {
    backgroundColor: '#059669',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  editButton: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    backgroundColor: '#6b7280',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});