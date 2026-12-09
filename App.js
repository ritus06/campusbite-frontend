import React, { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { QRCodeSVG } from 'qrcode.react';

const socket = io('http://localhost:5000');

function App() {
    const [role, setRole] = useState('student');
    const [menu, setMenu] = useState([]);
    const [cart, setCart] = useState([]);
    const [studentName, setStudentName] = useState('');
    const [slot, setSlot] = useState('1:00 PM - 1:15 PM');
    const [myOrder, setMyOrder] = useState(null);
    const [allOrders, setAllOrders] = useState([]);

    useEffect(() => {
        axios.get('http://localhost:5000/api/menu').then(res => setMenu(res.data));
        axios.get('http://localhost:5000/api/orders').then(res => setAllOrders(res.data));

        socket.on('new_order', (order) => {
            setAllOrders(prev => [...prev, order]);
        });

        socket.on('order_status_updated', (updatedOrder) => {
            setAllOrders(prev => prev.map(o => o.orderId === updatedOrder.orderId ? updatedOrder : o));
            setMyOrder(prev => (prev && prev.orderId === updatedOrder.orderId ? updatedOrder : prev));
        });

        return () => {
            socket.off('new_order');
            socket.off('order_status_updated');
        };
    }, []);

    const addToCart = (item) => setCart([...cart, item]);
    const removeFromCart = (index) => setCart(cart.filter((_, i) => i !== index));
    const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);

    const placeOrder = async() => {
        if (!studentName.trim()) return alert("Kripya apna naam likhein!");
        if (cart.length === 0) return alert("Cart mein kam se kam ek item add karein!");
        const res = await axios.post('http://localhost:5000/api/orders', { studentName, items: cart, slot });
        setMyOrder(res.data);
        setCart([]);
    };

    const updateStatus = async(orderId, status) => {
        await axios.patch(`http://localhost:5000/api/orders/${orderId}`, { status });
    };

    return ( <
            div style = {
                { minHeight: '100vh', backgroundColor: '#f4f6f9', fontFamily: 'sans-serif', color: '#1f2937' }
            } >
            <
            header style = {
                { background: 'linear-gradient(135deg, #ff512f 0%, #dd2476 100%)', color: 'white', padding: '18px 24px' }
            } >
            <
            div style = {
                { maxWidth: '900px', margin: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }
            } >
            <
            div >
            <
            h1 style = {
                { margin: 0, fontSize: '24px' }
            } > 🍔CampusBite < /h1> <
            small > Smart Canteen Pre - Ordering System < /small> < /
            div > <
            div >
            <
            button onClick = {
                () => setRole('student')
            }
            style = {
                { padding: '8px 16px', marginRight: '8px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer', background: role === 'student' ? 'white' : 'rgba(255,255,255,0.2)', color: role === 'student' ? '#dd2476' : 'white' }
            } > 👨‍🎓Student <
            /button> <
            button onClick = {
                () => setRole('admin')
            }
            style = {
                { padding: '8px 16px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer', background: role === 'admin' ? 'white' : 'rgba(255,255,255,0.2)', color: role === 'admin' ? '#dd2476' : 'white' }
            } > 🧑‍🍳Admin <
            /button> < /
            div > <
            /div> < /
            header >

            <
            main style = {
                { maxWidth: '900px', margin: '24px auto', padding: '0 16px' }
            } > {
                role === 'student' ? ( <
                    div style = {
                        { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }
                    } >
                    <
                    div >
                    <
                    h2 > 📋Today 's Menu</h2> {
                    menu.map(item => ( <
                        div key = { item.id }
                        style = {
                            { background: 'white', borderRadius: '12px', padding: '16px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }
                        } >
                        <
                        div >
                        <
                        h4 style = {
                            { margin: '0 0 4px 0' }
                        } > { item.name } < /h4> <
                        span style = {
                            { color: '#059669', fontWeight: 'bold' }
                        } > ₹{ item.price } < /span> <
                        span style = {
                            { color: '#6b7280', fontSize: '13px', marginLeft: '10px' }
                        } > ⏱️{ item.prepTime }
                        mins < /span> < /
                        div > <
                        button onClick = {
                            () => addToCart(item)
                        }
                        style = {
                            { background: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3', padding: '8px 16px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }
                        } >
                        +Add <
                        /button> < /
                        div >
                    ))
                } <
                /div>

                <
                div >
                <
                div style = {
                    { background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }
                } >
                <
                h2 style = {
                    { marginTop: 0 }
                } > 🛒Your Cart({ cart.length }) < /h2> {
                cart.map((item, idx) => ( <
                    div key = { idx }
                    style = {
                        { display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px dashed #e5e7eb' }
                    } >
                    <
                    span > { item.name } < /span> <
                    div >
                    <
                    span style = {
                        { fontWeight: 'bold', marginRight: '10px' }
                    } > ₹{ item.price } < /span> <
                    button onClick = {
                        () => removeFromCart(idx)
                    }
                    style = {
                        { background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }
                    } > ✕ < /button> < /
                    div > <
                    /div>
                ))
            } <
            h4 style = {
                { display: 'flex', justifyContent: 'space-between' }
            } >
            <
            span > Total: < /span> <
            span style = {
                { color: '#059669' }
            } > ₹{ totalAmount } < /span> < /
            h4 >

            <
            input type = "text"
            placeholder = "Apna Naam Likhein"
            value = { studentName }
            onChange = { e => setStudentName(e.target.value) }
            style = {
                { width: '100%', boxSizing: 'border-box', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }
            }
            /> <
            select value = { slot }
            onChange = { e => setSlot(e.target.value) }
            style = {
                { width: '100%', padding: '10px', marginBottom: '14px', borderRadius: '8px', border: '1px solid #d1d5db' }
            } >
            <
            option > 1: 00 PM - 1: 15 PM(Lunch) < /option> <
            option > 1: 15 PM - 1: 30 PM(Lunch) < /option> <
            option > 4: 30 PM - 4: 45 PM(Snacks) < /option> < /
            select > <
            button onClick = { placeOrder }
            style = {
                { width: '100%', padding: '12px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }
            } >
            Confirm & Pay₹ { totalAmount } <
            /button> < /
            div >

            {
                myOrder && ( <
                    div style = {
                        { marginTop: '20px', background: 'white', padding: '20px', borderRadius: '12px', borderTop: '5px solid #10b981', textAlign: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }
                    } >
                    <
                    span style = {
                        { background: myOrder.status === 'Ready' ? '#d1fae5' : '#fef3c7', color: myOrder.status === 'Ready' ? '#065f46' : '#92400e', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold' }
                    } > ●Status: { myOrder.status } <
                    /span> <
                    h3 > Token# { myOrder.orderId } < /h3> <
                    p > Slot: { myOrder.slot } < /p> <
                    QRCodeSVG value = { myOrder.qrToken }
                    size = { 130 }
                    /> < /
                    div >
                )
            } <
            /div> < /
            div >
        ): ( <
            div >
            <
            h2 > 🧑‍🍳Live Kitchen Orders({ allOrders.length }) < /h2> {
            allOrders.map(order => ( <
                div key = { order.orderId }
                style = {
                    { background: 'white', borderRadius: '12px', padding: '18px', marginBottom: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }
                } >
                <
                h4 > { order.orderId } - { order.studentName }({ order.slot }) < /h4> <
                p > { order.items.map(i => i.name).join(', ') }• < strong > ₹{ order.totalAmount } < /strong></p >
                <
                p > Status: < strong > { order.status } < /strong></p >
                <
                button onClick = {
                    () => updateStatus(order.orderId, 'Ready')
                }
                style = {
                    { padding: '8px 14px', marginRight: '8px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }
                } >
                Mark Ready <
                /button> <
                button onClick = {
                    () => updateStatus(order.orderId, 'Delivered')
                }
                style = {
                    { padding: '8px 14px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }
                } >
                Delivered <
                /button> < /
                div >
            ))
        } <
        /div>
)
} <
/main> < /
div >
);
}

export default App;