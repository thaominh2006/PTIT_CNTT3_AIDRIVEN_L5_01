import {useEffect, useState} from 'react';

const WEEKDAYS = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

/**
 * Format an ISO date string (YYYY-MM-DD) as Vietnamese weekday and day/month, e.g. "Thứ Hai, 14/12".
 */
function formatBookingDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return dateStr;
  }
  const weekday = WEEKDAYS[date.getDay()];
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return `${weekday}, ${dd}/${mm}`;
}

export default function MyBookings({onBookRoom}) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/bookings?owner=Nam')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách lịch');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setBookings(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const cancelBooking = async (id) => {
    setError('');
    setCancellingId(id);
    try {
      const response = await fetch(`/api/bookings/${id}/cancel`, {method: 'PATCH'});
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Không thể hủy lịch');
      }
      setBookings((prev) => prev.filter((item) => item.id !== id));
      setConfirmingId((prev) => (prev === id ? null : prev));
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <p className="status-text">Đang tải lịch đặt phòng...</p>;
  }

  return (
    <section className="my-bookings" aria-label="Lịch đặt phòng của tôi">
      {error && <p className="error-text">{error}</p>}
      {bookings.length === 0 ? (
        !error && (
          <div className="empty-state">
            <p>Bạn chưa có lịch đặt phòng nào.</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onBookRoom?.()}
            >
              Đặt phòng
            </button>
          </div>
        )
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => {
            const isConfirming = confirmingId === booking.id;
            const isCancelling = cancellingId === booking.id;
            return (
              <article key={booking.id} className="booking-card">
                <div className="booking-card-main">
                  <div>
                    <h2 className="booking-title">{booking.title}</h2>
                    <p className="booking-room">{booking.roomName}</p>
                    <p className="booking-time">
                      {formatBookingDate(booking.date)} · {booking.startTime}–{booking.endTime}
                    </p>
                  </div>
                  {!isConfirming && (
                    <div className="booking-actions">
                      <button
                        type="button"
                        className="btn-primary"
                        disabled={cancellingId !== null}
                        onClick={() => setConfirmingId(booking.id)}
                      >
                        Hủy
                      </button>
                    </div>
                  )}
                </div>
                {isConfirming && (
                  <div className="booking-confirm" role="region" aria-label="Xác nhận hủy lịch">
                    <p className="booking-confirm-text">Bạn chắc chắn muốn hủy lịch này?</p>
                    <div className="booking-confirm-actions">
                      <button
                        type="button"
                        className="btn-primary"
                        disabled={isCancelling}
                        onClick={() => cancelBooking(booking.id)}
                      >
                        Chắc chắn hủy
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={isCancelling}
                        onClick={() => setConfirmingId(null)}
                      >
                        Không
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
