import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_BANCO = '@dados_hqs';

export const storage = {
  async salvarHQs(lista) {
    try {
      await AsyncStorage.setItem(CHAVE_BANCO, JSON.stringify(lista));
    } catch (e) {
      console.error("Erro ao salvar", e);
    }
  },
  async buscarHQs() {
    try {
      const dados = await AsyncStorage.getItem(CHAVE_BANCO);
      return dados ? JSON.parse(dados) : [];
    } catch (e) {
      console.error("Erro ao buscar", e);
      return [];
    }
  }
};