export interface Juego {
  id?: number;
  nombre: string;
  plataforma?: string;
  genero?: string;
  precio: number;
  stock?: number;
}

export interface NuevoJuego {
  nombre: string;
  plataforma: string;
  genero: string;
  precio: number;
  stock: number;
}

export interface Cliente {
  id?: number;
  nombre: string;
  apellido: string;
  correo?: string;
  telefono?: string;
  email: string;
}

export interface Venta {
  id?: number;
  id_venta?: number;
  idventa?: number;
  clienteId?: number;
  id_cliente?: number;
  idcliente?: number;
  id_gamer?: number;
  idgamer?: number;
  cliente?: string;
  nombre_cliente?: string;
  juegoId?: number;
  id_juego?: number;
  idjuego?: number;
  id_videojuego?: number;
  juego?: string;
  nombre_juego?: string;
  cantidad?: number;
  total?: number;
  precio?: number;
  fecha?: string;
  estado?: string;
}
