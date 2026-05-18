import React, { useState } from 'react';
import LoginScreen from './src/screens/LoginScreen';
import MainScreen from './src/screens/MainScreen';

export default function App() {
  const [usuarioLogado, setUsuarioLogado] = useState(false);
  const [dadosDono, setDadosDono] = useState(null);

  if (!usuarioLogado) {
    return (
      <LoginScreen 
        onLoginSucesso={(dados) => {
          setDadosDono(dados);
          setUsuarioLogado(true);
        }} 
      />
    );
  }

  return (
    <MainScreen 
      dono={dadosDono} 
      onSair={() => {
        setDadosDono(null);
        setUsuarioLogado(false);
      }} 
    />
  );
}