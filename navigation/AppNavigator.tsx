// config/navigation/AppNavigator.tsx
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, Text } from "react-native"; // Importamos para debug

// Importaciones con la ruta correcta
import LoginScreen from "../screens/LoginScreen";
import HomeScreen from ".././screens/HomeScreen";
import RegisterScreen from ".././screens/RegisterScreen";
import ForgotPasswordScreen from ".././screens/ForgotPasswordScreen";

import DashboardAdmin from ".././screens/Admin/Dashboard";
import DashboardEmpresa from ".././screens/Empresa/Dashboard";
import DashboardCandidato from ".././screens/Candidato/Dashboard";


//administrador
import Candidatos from "../screens/Admin/Candidatos";  
import Vacantes from "../screens/Admin/Vacantes";
import Empresas from "../screens/Admin/Empresas";
import AnalisisCV from "../screens/Admin/AnalisisCV";
import PerfilAdmin from "../screens/Admin/Perfil";
import DetalleUsuario from "../screens/Admin/DetalleUsuario";
import CrearEmpresa from "../screens/Admin/CrearEmpresa";
import CrearVacante from "../screens/Admin/CrearVacante";

//Empresa 
import Reportes from "../screens/Empresa/Reportes";
import PerfilEmpresa from "../screens/Empresa/Perfil";
import BuscarTalento from "../screens/Empresa/BuscarTalento";


//candidato
import Perfil from "../screens/Candidato/Perfil";
import MisPostulaciones from "../screens/Candidato/MisPostulaciones";
import BuscarVacantes from "../screens/Candidato/Vacantes";



const Stack = createNativeStackNavigator();

// Componente de prueba para verificar que la navegación funciona
function DebugScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24 }}>✅ Navegación funcionando</Text>
      <Text>Si ves esto, AppNavigator está cargando</Text>
    </View>
  );
}

export default function AppNavigator() {
  console.log('AppNavigator montado'); // Verificar que se monta

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: '#F9FAFB',
          },
        }}
      >
        {/* Debug screen para verificar navegación */}
        <Stack.Screen name="Debug" component={DebugScreen} />
        
        {/* Pantallas públicas */}
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />

        {/* Dashboards */}
        <Stack.Screen name="Admin" component={DashboardAdmin} />
        <Stack.Screen name="Empresa" component={DashboardEmpresa} />
        <Stack.Screen name="Candidato" component={DashboardCandidato} />
        <Stack.Screen name="MisPostulaciones"component={MisPostulaciones}/>
        
        {/* pantallas administrador */}
        <Stack.Screen name="AnalisisCV" component={AnalisisCV}></Stack.Screen>
        <Stack.Screen name="Candidatos" component={Candidatos}></Stack.Screen>
        <Stack.Screen name="Empresas" component={Empresas}></Stack.Screen>
        <Stack.Screen name="Vacantes" component={Vacantes}></Stack.Screen>
        <Stack.Screen name="Perfil" component={PerfilAdmin}></Stack.Screen>
        <Stack.Screen name="DetalleUsuario" component={DetalleUsuario}></Stack.Screen>
        <Stack.Screen name="CrearEmpresa" component={CrearEmpresa}></Stack.Screen>
        <Stack.Screen name="CrearVacante" component={CrearVacante}></Stack.Screen>

         {/* pantallas Empresa*/}
         <Stack.Screen name="PerfilEmpresa" component={PerfilEmpresa}></Stack.Screen>
         <Stack.Screen name="Reportes" component={Reportes}></Stack.Screen>
         <Stack.Screen name="BuscarTalento" component={BuscarTalento}></Stack.Screen>

         {/* pantallas Empresa*/}
        <Stack.Screen name="vacantes" component={BuscarVacantes}></Stack.Screen>

        
      </Stack.Navigator>
    </NavigationContainer>
  );
}