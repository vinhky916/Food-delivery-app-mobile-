import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { db, auth } from '../firebaseConfig';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

export default function MessagesScreen() {
  const router = useRouter();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (!currentUser) {
        Alert.alert('Lỗi', 'Vui lòng đăng nhập để xem tin nhắn!');
        router.replace('/menu');
      }
    });

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if (loading || !user) return;

    const conversationsRef = collection(db, `users/${user.uid}/conversations`);
    const q = query(conversationsRef, orderBy('lastMessageTimestamp', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const convos = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setConversations(convos);
      console.log('Conversations updated:', convos);
    }, (error) => {
      console.error('Error fetching conversations:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách tin nhắn.');
    });

    return () => unsubscribe();
  }, [user, loading]);

  useEffect(() => {
    if (!selectedConversation) {
      setMessages([]);
      return;
    }

    const messagesRef = collection(db, `users/${user.uid}/conversations/${selectedConversation.id}/messages`);
    const q = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(msgs);
      console.log('Messages updated:', msgs);
    }, (error) => {
      console.error('Error fetching messages:', error);
      Alert.alert('Lỗi', 'Không thể tải tin nhắn.');
    });

    return () => unsubscribe();
  }, [selectedConversation, user]);

  const handleBack = () => {
    if (selectedConversation) {
      setSelectedConversation(null);
    } else {
      console.log('Navigating to MenuScreen');
      router.replace('/menu');
    }
  };

  const goToHome = () => {
    console.log('Navigating to MenuScreen');
    router.replace('/menu');
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập nội dung tin nhắn!');
      return;
    }

    try {
      const messageData = {
        senderId: user.uid,
        text: newMessage.trim(),
        timestamp: serverTimestamp(),
      };

      await addDoc(
        collection(db, `users/${user.uid}/conversations/${selectedConversation.id}/messages`),
        messageData
      );

      await addDoc(collection(db, `users/${user.uid}/conversations`), {
        recipientId: selectedConversation.recipientId,
        lastMessage: newMessage.trim(),
        lastMessageTimestamp: serverTimestamp(),
      });

      setNewMessage('');
      console.log('Message sent:', messageData);
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Lỗi', 'Không thể gửi tin nhắn.');
    }
  };

  const renderConversation = ({ item }) => (
    <TouchableOpacity
      style={styles.conversationItem}
      onPress={() => setSelectedConversation(item)}
    >
      <View style={styles.avatarPlaceholder}>
        <Ionicons name="person-circle" size={40} color="#ccc" />
      </View>
      <View style={styles.conversationDetails}>
        <Text style={styles.conversationName}>
          {item.recipientId === 'support' ? 'Hỗ trợ Chợp Chợp' : `User ${item.recipientId.slice(0, 8)}`}
        </Text>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {item.lastMessage || 'Chưa có tin nhắn'}
        </Text>
      </View>
      <Text style={styles.conversationTime}>
        {item.lastMessageTimestamp
          ? new Date(item.lastMessageTimestamp.toDate()).toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
            })
          : ''}
      </Text>
    </TouchableOpacity>
  );

  const renderMessage = ({ item }) => (
    <View
      style={[
        styles.messageBubble,
        item.senderId === user.uid ? styles.sentMessage : styles.receivedMessage,
      ]}
    >
      <Text style={item.senderId === user.uid ? styles.sentMessageText : styles.receivedMessageText}>
        {item.text}
      </Text>
      <Text style={item.senderId === user.uid ? styles.sentMessageTime : styles.receivedMessageTime}>
        {item.timestamp
          ? new Date(item.timestamp.toDate()).toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'Đang gửi...'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {selectedConversation ? 'Tin nhắn' : 'Hội thoại'}
        </Text>
        <TouchableOpacity onPress={goToHome} style={styles.homeButton}>
          <Text style={styles.homeButtonText}>Trang chủ</Text>
        </TouchableOpacity>
      </View>

      {selectedConversation ? (
        <>
          <FlatList
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            style={styles.messageList}
            contentContainerStyle={{ paddingBottom: 16, paddingTop: 16 }}
          />
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.messageInput}
              placeholder="Nhập tin nhắn..."
              value={newMessage}
              onChangeText={setNewMessage}
              multiline
            />
            <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
              <Ionicons name="send" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderConversation}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Chưa có hội thoại nào.</Text>
          }
          contentContainerStyle={{ paddingVertical: 16 }}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  backButton: {
    marginRight: 16,
  },
  homeButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#D62828',
    borderRadius: 8,
  },
  homeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    color: '#333',
  },
  conversationItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  avatarPlaceholder: {
    marginRight: 12,
  },
  conversationDetails: {
    flex: 1,
  },
  conversationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  conversationTime: {
    fontSize: 12,
    color: '#999',
  },
  messageList: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
  },
  sentMessage: {
    backgroundColor: '#D62828',
    alignSelf: 'flex-end',
  },
  receivedMessage: {
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  sentMessageText: {
    fontSize: 16,
    color: '#fff',
  },
  receivedMessageText: {
    fontSize: 16,
    color: '#333',
  },
  sentMessageTime: {
    fontSize: 12,
    color: '#ffdede',
    marginTop: 4,
    textAlign: 'right',
  },
  receivedMessageTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    textAlign: 'right',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    alignItems: 'center',
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: -2 },
    shadowRadius: 4,
  },
  messageInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    fontSize: 16,
    maxHeight: 100,
    backgroundColor: '#fff',
  },
  sendButton: {
    backgroundColor: '#D62828',
    borderRadius: 20,
    padding: 12,
    marginLeft: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 32,
  },
});