
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from '../pages/Home/Home'
import Login from '../pages/Login/Login'
import Cadastro from '../pages/Cadastro/Cadastro'
import Campanhas from '../pages/Campanhas/Campanhas'
import ONGs from '../pages/ONGs/ONGs'
import CampanhaDetalhes from '../pages/CampanhaDetalhes/CampanhaDetalhes'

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
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
