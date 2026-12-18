import { Component } from "react";

// Pengganti layar putih kosong bila sebuah halaman gagal dimuat.
export default class PageErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  // Pindah halaman menghapus tampilan error sebelumnya.
  componentDidUpdate(prevProps) {
    if (this.state.failed && prevProps.pathname !== this.props.pathname) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main role="alert" className="flex min-h-[100svh] flex-col items-center justify-center gap-3 bg-background px-6 text-center text-foreground">
        <h1 className="text-2xl font-bold tracking-[-0.02em]">Halaman gagal dimuat</h1>
        <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground">
          Periksa koneksi internetmu, lalu muat ulang halaman ini.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-3 rounded-full bg-foreground px-6 py-3 text-[15px] font-semibold text-background transition-opacity hover:opacity-85"
        >
          Muat ulang
        </button>
      </main>
    );
  }
}
