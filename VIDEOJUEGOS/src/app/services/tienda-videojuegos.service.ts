import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cliente, Juego, NuevoJuego, Venta } from '../models/videojuego.model';

export interface DetalleVentaPayload {
  idjuego: number;
  id_juego?: number;
  cantidad: number;
  precio: number;
}

export interface NuevaVentaPayload {
  id_cliente: number;
  total?: number;
  estado?: string;
  videojuegos: DetalleVentaPayload[];
  id_juego?: number;
  cantidad?: number;
  precio?: number;
}

@Injectable({
  providedIn: 'root'
})
export class TiendaVideojuegosService {
  private http = inject(HttpClient);
  private baseUrl = 'http://vmi3607581.contaboserver.net/videojuego';

  obtenerLista(): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/lista`);
  }

  obtenerJuegos(): Observable<Juego[]> {
    return this.http.get<Juego[]>(`${this.baseUrl}/juegos`);
  }

  crearJuego(juego: NuevoJuego): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/nuevo_juego`, juego);
  }

  crearCliente(cliente: Cliente): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/nuevo_cliente`, cliente);
  }

  obtenerVentas(): Observable<Venta[]> {
    return this.http.get<Venta[]>(`${this.baseUrl}/ventas`);
  }

  registrarVenta(venta: NuevaVentaPayload): Observable<unknown> {
  const listaJuegos =
    venta.videojuegos && venta.videojuegos.length > 0
      ? venta.videojuegos.map((j) => ({
          idjuego: Number(j.idjuego ?? j.id_juego ?? 0),
          cantidad: Number(j.cantidad ?? 1),
          precio: Number(j.precio ?? 0)
        }))
      : [
          {
            idjuego: Number(venta.id_juego ?? 0),
            cantidad: Number(venta.cantidad ?? 1),
            precio: Number(venta.precio ?? 0)
          }
        ];

  const totalCalculado =
    venta.total ??
    listaJuegos.reduce((acc, j) => acc + Number(j.precio) * Number(j.cantidad), 0);

  const body = {
    idcliente: Number(venta.id_cliente),
    total: Number(totalCalculado),
    estado: venta.estado ?? 'completada',
    videojuegos: listaJuegos
  };

  return this.http.post(`${this.baseUrl}/nueva_venta`, body);
}
}