
import { BrowserRouter, Routes, Route } from 'react-router-dom'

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

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/campanhas" element={<Campanhas />} />
        <Route path="/ongs" element={<ONGs />} />
        <Route path="/campanhas/:id" element={<CampanhaDetalhes />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/contato" element={<Contato />} />
        <Route path="/cadastro-campanha" element={<CadastroCampanha />} />
        <Route path="/painel-ong" element={<PainelOng />} />
        <Route path="/painel-ong/campanhas/:id/editar"element={<CadastroCampanha />}/>
        <Route path="/cadastro-campanha" element={<CadastroCampanha />} />
        <Route path="/campanhas/:id/editar" element={<CadastroCampanha />} />
        <Route path="/ongs/:id" element={<OngDetalhes />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
