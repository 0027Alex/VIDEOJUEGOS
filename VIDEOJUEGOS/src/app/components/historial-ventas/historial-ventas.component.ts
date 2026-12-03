import { Component, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';

const API = 'http://vmi3607581.contaboserver.net/videojuego';

@Component({
  selector: 'app-historial-ventas',
  imports: [CurrencyPipe],
  templateUrl: './historial-ventas.component.html',
  styleUrl: './historial-ventas.component.css'
})
export class HistorialVentasComponent implements OnInit {
  ventas: any[] = [];
  cargando = true;
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    forkJoin({
      ventas: this.http.get<any[]>(`${API}/ventas`),
      gamers: this.http.get<any[]>(`${API}/lista`)
    }).subscribe({
      next: ({ ventas, gamers }) => {
        this.ventas = ventas.map(v => {
          const g = gamers.find(x => x.id == v.id_gamer);
          return { ...v, nombreCliente: g?.nombre ?? v.id_gamer };
        });
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudo cargar el historial de ventas.';
        this.cargando = false;
      }
    });
  }
}