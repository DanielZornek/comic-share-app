import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Alert, ScrollView, ImageBackground } from 'react-native';

export default function LoginScreen({ onLoginSucesso }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState(''); 
  const [telefone, setTelefone] = useState('');

  const handleCadastroDono = () => {
    if (nome.trim() && email.trim() && telefone.trim()) {
      onLoginSucesso({ nome, email: email.toLowerCase().trim(), telefone });
    } else {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
    }
  };

  return (
    <ImageBackground 
      source={require('../../assets/fundo-batman.jpg')} 
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.containerCenter}>
        <View style={styles.cardLogin}>
          <Text style={styles.logo}>📚 ComicShare</Text>
          <Text style={styles.sub}>Perfil do Usuário</Text>
          
          <TextInput style={styles.input} placeholder="Seu Nome" placeholderTextColor="#999" value={nome} onChangeText={setNome} />
          <TextInput style={styles.input} placeholder="Seu E-mail" placeholderTextColor="#999" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <TextInput style={styles.input} placeholder="Seu Telefone" placeholderTextColor="#999" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
          
          <Button title="Entrar no Painel" color="#6200ee" onPress={handleCadastroDono} />
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  containerCenter: { 
    flexGrow: 1, 
    justifyContent: 'center', 
    padding: 20, 
  },
  cardLogin: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)', // Fundo branco com 92% de opacidade para dar contraste
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    // Efeito de sombra leve para o card flutuar sobre o fundo
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  logo: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 5, color: '#6200ee' },
  sub: { fontSize: 16, textAlign: 'center', marginBottom: 25, color: '#666' },
  input: { backgroundColor: '#fff', borderColor: '#ccc', borderWidth: 1, padding: 10, borderRadius: 5, marginBottom: 15, color: '#333' },
});