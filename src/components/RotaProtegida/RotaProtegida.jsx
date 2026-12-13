import { Navigate, useLocation } from 'react-router-dom'

// Protege páginas que exigem login.
// somenteOng: além de logado, precisa ser responsável de uma ONG.
function RotaProtegida({ children, somenteOng = false }) {
  const location = useLocation()

  const logado = Boolean(localStorage.getItem('token'))

  if (!logado) {
    // Guarda a página pedida para voltar a ela depois do login.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (somenteOng && !localStorage.getItem('ongId')) {
    return <Navigate to="/" replace />
  }

  return children
}

export default RotaProtegida