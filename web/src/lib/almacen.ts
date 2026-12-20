// localStorage con tolerancia a errores (modo privado, sin espacio).
// Las claves son las mismas que usa la app anterior, así cada celular conserva lo que eligió.
export function leer(clave: string): string | null {
  try {
    return localStorage.getItem(clave)
  } catch {
    return null
  }
}

export function guardar(clave: string, valor: string) {
  try {
    localStorage.setItem(clave, valor)
  } catch {
    // Sin espacio o en modo privado: se sigue sin guardar.
  }
}
