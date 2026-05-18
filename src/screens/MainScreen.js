import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, Button, FlatList, Alert, TouchableOpacity, Linking } from 'react-native';
import * as Location from 'expo-location';
import * as Calendar from 'expo-calendar';
import { storage } from '../database/storage';

export default function MainScreen({ dono, onSair }) {
  const [tituloHQ, setTituloHQ] = useState('');
  const [emprestimos, setEmprestimos] = useState([]);

  useEffect(() => {
    async function carregar() {
      const dados = await storage.buscarHQs();
      setEmprestimos(dados);
    }
    carregar();
  }, []);

  const abrirNoMapa = (lat, lon) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
    
    Linking.openURL(url).catch(() => {
      Alert.alert('Erro', 'Não foi possível abrir o Google Maps no seu aparelho.');
    });
  };

  const registrarEmprestimo = async () => {
    if (!tituloHQ.trim()) {
      Alert.alert('Erro', 'Preencha o nome da HQ.');
      return;
    }

    try {
      const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
      if (locStatus !== 'granted') {
        Alert.alert('Permissão', 'Precisamos da localização para cadastrar o ponto de coleta.');
        return;
      }
      const localizacao = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = localizacao.coords;

      const { status: calStatus } = await Calendar.requestCalendarPermissionsAsync();
      if (calStatus === 'granted') {
        const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
        const defaultCalendar = calendars.find(cal => cal.isPrimary) || calendars[0];
        if (defaultCalendar) {
          const dataDevolucao = new Date();
          dataDevolucao.setDate(dataDevolucao.getDate() + 15);
          await Calendar.createEventAsync(defaultCalendar.id, {
            title: `Período da HQ [${tituloHQ}] ativa no ComicShare`,
            startDate: dataDevolucao,
            endDate: new Date(dataDevolucao.getTime() + 60 * 60 * 1000),
            timeZone: 'GMT-3',
          });
        }
      }

      // Salva a HQ atrelando ao E-mail de quem criou o post
      const novoRegistro = {
        id: Date.now().toString(),
        titulo: tituloHQ,
        donoNome: dono?.nome || 'Anônimo',
        donoEmail: dono?.email || '', // Vincula o e-mail criador
        donoTel: dono?.telefone || 'N/A',
        lat: latitude.toFixed(4),
        lon: longitude.toFixed(4),
        data: new Date().toLocaleDateString('pt-BR'),
        status: 'Disponível para Empréstimo'
      };

      const listaAtualizada = [novoRegistro, ...emprestimos];
      setEmprestimos(listaAtualizada);
      await storage.salvarHQs(listaAtualizada);

      setTituloHQ('');
      Alert.alert('Sucesso', `HQ disponibilizada para a comunidade!`);
    } catch (error) {
      Alert.alert('Erro', error.message);
    }
  };

  const alternarStatus = async (id) => {
    const listaModificada = emprestimos.map(item => {
      if (item.id === id) {
        return {
          ...item,
          status: item.status === 'Disponível para Empréstimo' ? 'Já Emprestada 📖' : 'Disponível para Empréstimo'
        };
      }
      return item;
    });
    setEmprestimos(listaModificada);
    await storage.salvarHQs(listaModificada);
  };

  const apagarEmprestimo = async (id) => {
    const listaFiltrada = emprestimos.filter(item => item.id !== id);
    setEmprestimos(listaFiltrada);
    await storage.salvarHQs(listaFiltrada);
    Alert.alert('Removido', 'Sua publicação foi excluída.');
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.btnVoltar} onPress={onSair}>
          <Text style={styles.txtVoltar}>⬅️ Sair / Trocar Perfil</Text>
        </TouchableOpacity>
        <Text style={styles.welcome}>Usuário: {dono?.nome}</Text>
      </View>

      <Text style={styles.header}>Mural de HQs da Comunidade</Text>
      
      <View style={styles.form}>
        <Text style={styles.label}>Disponibilizar uma HQ sua:</Text>
        <TextInput style={styles.input} placeholder="Nome do Quadrinho / HQ" value={tituloHQ} onChangeText={setTituloHQ} />
        <Button title="Publicar no Mural com minha Localização" color="#03dac6" onPress={registrarEmprestimo} />
      </View>

      <Text style={styles.labelList}>HQs Disponíveis no Sistema:</Text>
      
      <FlatList
        data={emprestimos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          // O SEGREDO TÁ AQUI: Verifica se a HQ pertence ao usuário que está logado agora
          const ehDonoDessaHQ = item.donoEmail === dono?.email;

          return (
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Dono: {item.donoNome}</Text>
                <Text style={styles.cardDate}>{item.data}</Text>
              </View>
              <Text style={styles.cardText}>📚 Título: <Text style={styles.bold}>{item.titulo}</Text></Text>
              <Text style={styles.cardText}>📞 Contato: {item.donoTel}</Text>
              <Text style={styles.cardText}>
                ⚙️ Status: <Text style={[styles.bold, item.status === 'Disponível para Empréstimo' ? styles.statusDisp : styles.statusEmp]}>{item.status}</Text>
              </Text>

              {/* LINHA DE BOTÕES COMPARTILHADA */}
              <View style={styles.acoesRow}>
                <TouchableOpacity style={styles.btnAcaoMapa} onPress={() => abrirNoMapa(item.lat, item.lon)}>
                  <Text style={styles.txtBtn}>🗺️ Ver no Mapa</Text>
                </TouchableOpacity>
                
                {/* O IF EM AÇÃO NO VISUAL: Só renderiza se for o criador do post */}
                {ehDonoDessaHQ && (
                  <>
                    <TouchableOpacity style={styles.btnAcaoStatus} onPress={() => alternarStatus(item.id)}>
                      <Text style={styles.txtBtn}>🔄 Status</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.btnAcaoApagar} onPress={() => apagarEmprestimo(item.id)}>
                      <Text style={styles.txtBtn}>🗑️ Apagar</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 40, paddingHorizontal: 20, backgroundColor: '#f5f5f5' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  btnVoltar: { padding: 5 },
  txtVoltar: { color: '#6200ee', fontWeight: 'bold', fontSize: 14 },
  welcome: { fontSize: 13, color: '#777' },
  header: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: '#6200ee', textAlign: 'center' },
  form: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#ccc' },
  label: { fontSize: 15, marginBottom: 8, fontWeight: 'bold' },
  labelList: { fontSize: 15, marginBottom: 8, fontWeight: 'bold', color: '#444' },
  input: { backgroundColor: '#fff', borderColor: '#ccc', borderWidth: 1, padding: 8, borderRadius: 5, marginBottom: 12 },
  
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#6200ee', borderLeftWidth: 5 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: '#6200ee' },
  cardDate: { fontSize: 12, color: '#999' },
  cardText: { fontSize: 14, color: '#444', marginTop: 2 },
  bold: { fontWeight: 'bold' },
  
  statusDisp: { color: '#2e7d32' },
  statusEmp: { color: '#e65100' },

  acoesRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  btnAcaoMapa: { backgroundColor: '#2196f3', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 4, flex: 1, marginRight: 5, alignItems: 'center' },
  btnAcaoStatus: { backgroundColor: '#4caf50', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 4, flex: 1, marginRight: 5, alignItems: 'center' },
  btnAcaoApagar: { backgroundColor: '#f44336', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 4, flex: 1, alignItems: 'center' },
  txtBtn: { color: '#fff', fontWeight: 'bold', fontSize: 12 }
});