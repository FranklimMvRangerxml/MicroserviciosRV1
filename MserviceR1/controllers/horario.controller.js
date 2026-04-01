import { dbSqlite2Con } from "../../database/dbSqlite3.js"


export const CrearHorario = (req, res, next) => {
    const { asignadopor, cedula,horaEntrada, horaSalida, fechaInicio, fechaFin, turno } = req.body;
    
    if (!asignadopor|| !cedula || !horaEntrada || !horaSalida || !fechaInicio || !fechaFin || !turno) {
        return res.status(400).json({ error: "Todos los campos son requeridos" });
    }
    
    dbSqlite2Con.run(
        `INSERT INTO Horarios (asignadopor,cedula ,horaEntrada, horaSalida, fechaInicio, fechaFin, turno)
         VALUES (?, ?, ?, ?, ?,?,?)`,
        [asignadopor,cedula,horaEntrada, horaSalida, fechaInicio, fechaFin, turno],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: "Registro creado" });
        }
    );
}
export const VerHOrarios =(req,res,next)=>{
    dbSqlite2Con.all(`SELECT * FROM Horarios`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });

}

export const editarHorario = (req, res, next) => {
    const { id,asignadopor,cedula , horaEntrada, horaSalida, fechaInicio, fechaFin, turno } = req.body;
    
    if (!id) {
        return res.status(400).json({ error: "ID es requerido" });
    }
    
    dbSqlite2Con.run(
        `UPDATE Horarios
         SET asignadopor=?,cedula=? ,horaEntrada=?, horaSalida=?, fechaInicio=?, fechaFin=?, turno=?
         WHERE id=?`,
        [asignadopor,cedula, horaEntrada, horaSalida, fechaInicio, fechaFin, turno, id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Registro actualizado" });
        }
    );
}

export const deleteHOario =(req,res,next)=>{

dbSqlite2Con.run(
    `DELETE FROM Horarios WHERE id=?`,
    [req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Registro eliminado" });
    }
  );
}