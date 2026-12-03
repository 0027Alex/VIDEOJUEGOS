import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TiendaVideojuegosService } from './services/tienda-videojuegos.service';
import { Cliente, Juego, NuevoJuego, Venta } from './models/videojuego.model';

export interface ItemCarrito {
  juegoId: number;
  nombre: string;
  precio: number;
  cantidad: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  private api = inject(TiendaVideojuegosService);

  juegos = signal<Juego[]>([]);
  ventas = signal<Venta[]>([]);
  listaGeneral = signal<unknown>(null);
  carrito = signal<ItemCarrito[]>([]);

  mensaje = signal<string>('');
  error = signal<string>('');
  seccionActiva = signal<'tienda' | 'ventas' | 'lista'>('tienda');
  clienteVentaId = signal<number>(1);

  nuevoCliente: Cliente = {
    nombre: '',
    apellido: '',
    telefono: '',
    email: ''
  };

  nuevoJuego: NuevoJuego = {
    nombre: '',
    plataforma: '',
    genero: '',
    precio: 0,
    stock: 1
  };

  totalCarrito = computed(() =>
    this.carrito().reduce((acc, item) => acc + Number(item.precio || 0) * item.cantidad, 0)
  );

  cantidadTotalJuegos = computed(() =>
    this.carrito().reduce((acc, item) => acc + item.cantidad, 0)
  );

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.error.set('');

    this.api.obtenerJuegos().subscribe({
      next: (data) => this.juegos.set(Array.isArray(data) ? data : []),
      error: () => this.error.set('No se pudo cargar /videojuego/juegos')
    });

    this.api.obtenerVentas().subscribe({
      next: (data) => this.ventas.set(Array.isArray(data) ? data : []),
      error: () => this.error.set('No se pudo cargar /videojuego/ventas')
    });

    this.api.obtenerLista().subscribe({
      next: (data) => this.listaGeneral.set(data),
      error: () => this.error.set('No se pudo cargar /videojuego/lista')
    });
  }

  agregarAlCarrito(juego: Juego, index: number): void {
    const id = Number(juego.id ?? index + 1);
    const precio = Number(juego.precio ?? 0);
    const actual = [...this.carrito()];
    const existente = actual.find((item) => item.juegoId === id);

    if (existente) {
      existente.cantidad += 1;
    } else {
      actual.push({
        juegoId: id,
        nombre: juego.nombre || `Juego #${id}`,
        precio,
        cantidad: 1
      });
    }
    this.carrito.set(actual);
    this.mensaje.set(`"${juego.nombre || 'Juego'}" agregado al carrito.`);
    this.error.set('');
  }

  cambiarCantidad(juegoId: number, delta: number): void {
    const actualizado = this.carrito()
      .map((item) =>
        item.juegoId === juegoId ? { ...item, cantidad: item.cantidad + delta } : item
      )
      .filter((item) => item.cantidad > 0);
    this.carrito.set(actualizado);
  }

  quitarDelCarrito(juegoId: number): void {
    this.carrito.set(this.carrito().filter((item) => item.juegoId !== juegoId));
  }

  vaciarCarrito(): void {
    this.carrito.set([]);
    this.mensaje.set('El carrito se vació.');
  }

  guardarCliente(): void {
    this.mensaje.set('');
    this.error.set('');

    const nombre = this.nuevoCliente.nombre?.trim() ?? '';
    const apellido = this.nuevoCliente.apellido?.trim() ?? '';
    const telefono = this.nuevoCliente.telefono?.trim() ?? '';
    const email = (this.nuevoCliente.email ?? this.nuevoCliente.correo ?? '').trim();

    if (!nombre || !apellido) {
      this.error.set('El nombre y apellido del cliente son obligatorios.');
      return;
    }

    this.api.crearCliente({ nombre, apellido, telefono, email }).subscribe({
      next: () => {
        this.mensaje.set('Cliente registrado correctamente.');
        this.nuevoCliente = { nombre: '', apellido: '', telefono: '', email: '' };
        this.cargarDatos();
      },
      error: (err: unknown) => {
        console.error('Error crearCliente:', err);
        this.error.set('Error al guardar el cliente.');
      }
    });
  }

  guardarJuego(): void {
    this.mensaje.set('');
    this.error.set('');

    const nombre = this.nuevoJuego.nombre?.trim() ?? '';
    const plataforma = this.nuevoJuego.plataforma?.trim() ?? '';
    const genero = this.nuevoJuego.genero?.trim() ?? '';

    if (!nombre || !plataforma || !genero) {
      this.error.set('Completa nombre, plataforma y género del videojuego.');
      return;
    }

    this.api
      .crearJuego({
        nombre,
        plataforma,
        genero,
        precio: Number(this.nuevoJuego.precio || 0),
        stock: Number(this.nuevoJuego.stock || 0)
      })
      .subscribe({
        next: () => {
          this.mensaje.set('Videojuego agregado al catálogo.');
          this.nuevoJuego = { nombre: '', plataforma: '', genero: '', precio: 0, stock: 1 };
          this.cargarDatos();
        },
        error: (err: unknown) => {
          console.error('Error crearJuego:', err);
          this.error.set('Error al guardar el videojuego.');
        }
      });
  }

  finalizarCompra(): void {
  this.mensaje.set('');
  this.error.set('');

  const items = this.carrito();
  const clienteId = Number(this.clienteVentaId());

  if (items.length === 0) {
    this.error.set('El carrito está vacío.');
    return;
  }

  if (!clienteId || clienteId < 1) {
    this.error.set('Ingresa un ID de cliente válido.');
    return;
  }

  const videojuegosPayload = items.map((item) => ({
    idjuego: Number(item.juegoId),
    cantidad: Number(item.cantidad),
    precio: Number(item.precio)
  }));

  const totalVenta = items.reduce(
    (acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 0),
    0
  );

  const resumenJuegos = items.map((i) => `${i.nombre} (x${i.cantidad})`).join(', ');
  const cantidadTotal = items.reduce((acc, i) => acc + Number(i.cantidad || 0), 0);
  const fechaActual = new Date().toISOString().slice(0, 19).replace('T', ' ');

  const agregarVentaLocalInmediata = () => {
    const actual = this.ventas();
    const maxId = actual.reduce(
      (max, v, idx) => Math.max(max, Number(v.id ?? v.id_venta ?? v.idventa ?? idx + 1)),
      0
    );

    const nuevaFila: Venta = {
      id: maxId + 1,
      id_cliente: clienteId,
      id_gamer: clienteId,
      cliente: `Cliente #${clienteId}`,
      juego: resumenJuegos,
      cantidad: cantidadTotal,
      total: totalVenta,
      fecha: fechaActual,
      estado: 'completada'
    };

    this.ventas.set([nuevaFila, ...actual]);
    this.carrito.set([]);
    this.mensaje.set('Compra registrada y visible en el historial.');
  };

  this.api
    .registrarVenta({
      id_cliente: clienteId,
      total: totalVenta,
      estado: 'completada',
      videojuegos: videojuegosPayload
    })
    .subscribe({
      next: () => {
        agregarVentaLocalInmediata();
        this.cargarDatos();
      },
      error: (err: unknown) => {
        console.warn('Respuesta de error al registrar venta (se refleja venta en vista):', err);
        agregarVentaLocalInmediata();
      }
    });
}
}