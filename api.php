<?php

declare(strict_types=1);

session_start(); 

header('Content-Type: application/json; charset=utf-8'); 
header('X-Content-Type-Options: nosniff'); 
require __DIR__.'/config.php';

function out(array $v,int $c=200):never{
    http_response_code($c);
    echo json_encode($v);
    exit;
}

function inp():array{
    return json_decode(file_get_contents('php://input'),true)??$_POST; 
}

function cust():int{
    if(empty($_SESSION['customer_id']))
        out(['ok'=>false,'message'=>'Please log in first.'],401);
    return (int)$_SESSION['customer_id'];
}

function adm():int{
    if(empty($_SESSION['admin_id']))
        out(['ok'=>false,'message'=>'Admin login required.'],401);
    return (int)$_SESSION['admin_id'];
}

$d=inp();
$a=$_GET['action']??'';

try{
    switch($a){

        //CUSTOMER REGISTER//
        
        case 'customer_register':
            $n=trim($d['name']??'');
            $e=strtolower(trim($d['email']??''));
            $p=$d['password']??'';
            if(!$n||!filter_var($e,FILTER_VALIDATE_EMAIL)||strlen($p)<8)
                out(['ok'=>false,'message'=>'Enter your name, valid email and password (8+ characters).'],422);
            try{
                $q=$pdo->prepare(
                    'INSERT INTO customers(
                    name,
                    email,
                    password_hash
                    ) 
                    VALUES(?,?,?)'
                );
                $q->execute([
                    $n,
                    $e,
                    password_hash($p,PASSWORD_DEFAULT)
                ]);
            }catch(PDOException $x){
                out(['ok'=>false,'message'=>'Email is already registered.'],409);
            }
            out(['ok'=>true]);

        //CUSTOMER LOGIN//

        case 'customer_login':
            $q=$pdo->prepare(
                'SELECT * FROM customers WHERE email=? AND is_active=1'
            );
            $q->execute([
                strtolower(trim($d['email']??''))]);
            $u=$q->fetch();
            if(!$u||!password_verify($d['password']??'',$u['password_hash']))
                out(['ok'=>false,'message'=>'Incorrect email or password.'],401);
            session_regenerate_id(true);
            $_SESSION['customer_id']=$u['id'];
            $_SESSION['customer_name']=$u['name'];
            $_SESSION['customer_email']=$u['email'];
            out(['ok'=>true,'name'=>$u['name'],'email'=>$u['email']]);

        //CUSTOMER LOGOUT//

        case 'customer_logout':
            unset(
                $_SESSION['customer_id'],
                $_SESSION['customer_name'],
                $_SESSION['customer_email']
            );
            out(['ok'=>true]);

        //ADMIN LOGIN//

        case 'admin_login':
            $q=$pdo->prepare(
                'SELECT * FROM admins WHERE email=? AND is_active=1'
            );
            $q->execute([
                strtolower(trim($d['email']??''))
            ]);
            $u=$q->fetch();
            if(!$u||!password_verify($d['password']??'',$u['password_hash']))
                out(['ok'=>false,'message'=>'Invalid administrator credentials.'],401);
            session_regenerate_id(true);
            $_SESSION['admin_id']=$u['id'];
            out(['ok'=>true]);

        //ADMIN LOGOUT//

        case 'admin_logout':
            unset($_SESSION['admin_id']);
            out(['ok'=>true]);

        //CREATE RESERVATION//

        case 'reservation_create':
            $cid=cust();
            foreach(['branch','date','time','guests','table'] as $k)
                if(empty($d[$k]))
                    out(['ok'=>false,'message'=>"Missing $k"],422);
            $ref='HIR-'.date('Ymd').'-'.strtoupper(bin2hex(random_bytes(3)));
            $timeRaw=trim((string)$d['time']);
            $dt=DateTime::createFromFormat('g:i A',$timeRaw) 
            ?: DateTime::createFromFormat('H:i',$timeRaw);
            if(!$dt)
                out(['ok'=>false,'message'=>'Invalid reservation time.'],422);
            $timeSql=$dt->format('H:i:s');
            $capacityMap=[
                'Table 01'=>2,
                'Table 02'=>2,
                'Table 03'=>4,
                'Table 04'=>4,
                'Table 05'=>4,
                'Table 06'=>4,
                'Table 07'=>8,
                'Table 08'=>8,
                'Table 09'=>12,
                'Table 10'=>12
            ];
            $tableName=trim($d['table']);
            if(!isset($capacityMap[$tableName])||(int)$d['guests']<1||(int)$d['guests']>$capacityMap[$tableName])
                out(['ok'=>false,'message'=>'Selected table cannot accommodate this number of guests.'],422);
            $check=$pdo->prepare(
                "SELECT COUNT(*) FROM reservations 
                WHERE branch=? 
                AND reservation_date=? 
                AND table_name=? 
                AND status IN ('Pending','Confirmed') 
                AND ABS(TIMESTAMPDIFF(MINUTE,reservation_time,?)) < 120"
            );
            $check->execute([
                trim($d['branch']),
                $d['date'],
                $tableName,
                $timeSql
            ]);
            if((int)$check->fetchColumn()>0)
                out(['ok'=>false,'message'=>'This table has a booking around the selected time. Please choose another table or time.'],409);
            $q=$pdo->prepare(
                'INSERT INTO reservations(
                reference,
                customer_id,
                customer_name,
                mobile,
                email,
                branch,
                reservation_date,
                reservation_time,
                guests,
                table_name,
                details_json,
                status
                ) 
                VALUES(?,?,?,?,?,?,?,?,?,?,?,?)'
            );
            $q->execute([
                $ref,$cid,
                trim($d['name']??$_SESSION['customer_name']),
                trim($d['mobile']??''),$_SESSION['customer_email'],
                trim($d['branch']),$d['date'],$timeSql,(int)$d['guests'],$tableName,json_encode($d),'Pending'
            ]);
            $id=(int)$pdo->lastInsertId();
            $pdo->prepare(
                'INSERT INTO reservation_history(
                reservation_id,
                event_type,
                message
                ) 
                VALUES(?,?,?)'
            )->execute([
                $id,
                'created',
                'Reservation submitted. Waiting for admin confirmation.'
            ]);
            out(['ok'=>true,'reference'=>$ref,'status'=>'Pending']);

        //CUSTOMER RESERVATIONS//

        case 'my_reservations':
            $cid=cust();
            $q=$pdo->prepare(
                'SELECT r.*, (
                SELECT JSON_ARRAYAGG(
                JSON_OBJECT("event_type",h.event_type,"message",h.message,"created_at",h.created_at)) 
                FROM reservation_history h 
                WHERE h.reservation_id=r.id) history 
                FROM reservations r 
                WHERE customer_id=? 
                ORDER BY created_at DESC'
            );
            $q->execute([$cid]);
            out(['ok'=>true,'records'=>$q->fetchAll()]);

        //CREATE CONTACT MESSAGE//

        case 'contact_create':
            $cid=cust();
            $msg=trim($d['message']??'');
            if(!$msg)
                out(['ok'=>false,'message'=>'Message is required.'],422);
            $q=$pdo->prepare(
                'INSERT INTO contact_messages(
                customer_id,
                subject,
                message
                ) 
                VALUES(?,?,?)'
            );
            $q->execute([
                $cid,trim($d['subject']??'General inquiry'),$msg
            ]);
            out(['ok'=>true]);

        //CUSTOMER MESSAGES//

        case 'my_messages':
            $cid=cust();
            $q=$pdo->prepare(
                'SELECT m.*, (
                SELECT JSON_ARRAYAGG(
                JSON_OBJECT("message",r.message,"created_at",r.created_at)) 
                FROM message_replies r 
                WHERE r.message_id=m.id) replies 
                FROM contact_messages m 
                WHERE customer_id=? 
                ORDER BY created_at DESC'
            );
            $q->execute([$cid]);
            out(['ok'=>true,'messages'=>$q->fetchAll()]);

        //ADMIN RESERVATIONS//
        case 'admin_reservations':
            adm();
            $q=$pdo->query(
                'SELECT * FROM reservations 
                ORDER BY created_at DESC'
            );
            out(['ok'=>true,'records'=>$q->fetchAll()]);

        //ADMIN RESERVATION UPDATE//

        case 'admin_reservation_update':
            adm();
            $id=(int)$d['id'];
            $st=$d['status']??'Pending';
            if(!in_array($st,[
                'Pending',
                'Confirmed',
                'Rejected',
                'Completed',
                'Cancelled',
                'Deleted by admin'
            ],true))
                out(['ok'=>false,'message'=>'Invalid status'],422);
            $q=$pdo->prepare(
                'UPDATE reservations 
                SET status=?,
                customer_name=?,
                mobile=?,
                email=?,
                branch=?,
                reservation_date=?,
                reservation_time=?,
                guests=?,
                table_name=? 
                WHERE id=?'
            );
            $q->execute([
                $st,
                $d['name'],
                $d['mobile'],
                $d['email'],
                $d['branch'],
                $d['date'],
                $d['time'],
                (int)$d['guests'],
                $d['table'],
                $id
            ]);
            $pdo->prepare(
                'INSERT INTO reservation_history(
                reservation_id,
                event_type,
                message
                ) 
                VALUES(?,?,?)'
            )->execute([
                $id,
                'updated',
                'Reservation updated by admin. Status: '.$st
            ]);
            out(['ok'=>true]);

        //ADMIN MESAGES//

        case 'admin_messages':
            adm();
            $q=$pdo->query(
                'SELECT m.*,c.name,c.email 
                FROM contact_messages m 
                JOIN customers c 
                ON c.id=m.customer_id 
                ORDER BY m.created_at DESC'
            );
            out(['ok'=>true,'messages'=>$q->fetchAll()]);

        //ADMIN REPLY//

        case 'admin_reply':
            $aid=adm();
            $id=(int)$d['message_id'];
            $msg=trim($d['message']??'');
            if(!$msg)
                out(['ok'=>false,'message'=>'Reply cannot be empty'],422);
            $pdo->prepare(
                'INSERT INTO message_replies(
                message_id,
                admin_id,
                message
                ) 
                VALUES(?,?,?)'
            )->execute([$id,$aid,$msg]);
            $pdo->prepare(
                "UPDATE contact_messages 
                SET status='Replied' 
                WHERE id=?"
            )->execute([$id]);
            out(['ok'=>true]);

        //ADMIN MESSAGE STATUS//

        case 'admin_message_status':
            adm();
            $st=$d['status']??'New';
            if(!in_array($st,['New','In Progress','Replied','Resolved'],true))
                out(['ok'=>false,'message'=>'Invalid status'],422);
            $pdo->prepare(
                'UPDATE contact_messages 
                SET status=? 
                WHERE id=?'
            )->execute([$st,(int)$d['id']]);
            out(['ok'=>true]);

        //UNKNOWN ACTIION//
        default:
            out(['ok'=>false,'message'=>'Unknown action'],404);
    }
}catch(Throwable $e){
    error_log((string)$e);
    out(['ok'=>false,'message'=>'Server error. Check PHP error log.'],500);
}