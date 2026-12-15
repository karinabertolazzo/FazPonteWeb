import { BrowserRouter, Routes, Route } from 'react-router-dom'

import RotaProtegida from '../components/RotaProtegida/RotaProtegida'

import Home from '../pages/Home/Home'
import Login from '../pages/Login/Login'
import Cadastro from '../pages/Cadastro/Cadastro'
import Campanhas from '../pages/Campanhas/Campanhas'
import ONGs from '../pages/ONGs/ONGs'
import CampanhaDetalhes from '../pages/CampanhaDetalhes/CampanhaDetalhes'
import Sobre from '../pages/Sobre/Sobre'
import Contato from '../pages/Contato/Contato'
import CadastroCampanha from '../pages/CadastroCampanha/CadastroCampanha'
import PainelOng from '../pages/PainelOng/PainelOng'
import OngDetalhes from '../pages/OngDetalhes/OngDetalhes'
import MinhasCartinhas from '../pages/MinhasCartinhas/MinhasCartinhas'
import MeuPerfil from '../pages/MeuPerfil/MeuPerfil'

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Páginas públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/cadastro-ong" element={<Cadastro />} />
        <Route path="/campanhas" element={<Campanhas />} />
        <Route path="/ongs" element={<ONGs />} />
        <Route path="/ongs/:id" element={<OngDetalhes />} />
        <Route path="/campanhas/:id" element={<CampanhaDetalhes />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/contato" element={<Contato />} />

        {/* Área da ONG: exige login como responsável de ONG */}
        <Route
          path="/cadastro-campanha"
          element={
            <RotaProtegida somenteOng>
              <CadastroCampanha />
            </RotaProtegida>
          }
        />
        <Route
          path="/campanhas/:id/editar"
          element={
            <RotaProtegida somenteOng>
              <CadastroCampanha />
            </RotaProtegida>
          }
        />
        <Route
          path="/painel-ong"
          element={
            <RotaProtegida somenteOng>
              <PainelOng />
            </RotaProtegida>
          }
        />
        <Route
          path="/meu-perfil"
          element={
            <RotaProtegida>
              <MeuPerfil />
            </RotaProtegida>
              }
        />
        {/* Padrinho: qualquer pessoa logada */}
        <Route
          path="/minhas-cartinhas"
          element={
            <RotaProtegida>
              <MinhasCartinhas />
            </RotaProtegida>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes