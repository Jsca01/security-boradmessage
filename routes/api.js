'use strict';
const db = require('./db.js');

module.exports = function (app) {
  
  app.route("/api/threads/:board")
     .all((req,res,next)=>{
         console.log('entro con ' + req.method);
         next();
     })
     .post(async(req,res,next) =>{
         //console.log(req.body);
         await db.newPost(req.body.text,req.body.delete_password);
         //setTimeout(()=>{} ,1000);
         res.redirect('/b/'+req.params.board);
     })
     .get(async (req,res) =>{
         let data = await db.findGeneral();
         res.json(data);
     })
     .put(async (req,res)=>{
         console.log(req.body.report_id+" "+req.params.board);
         await db.reportMessage(req.body.report_id);
         res.send("reported");
     })
     .delete(async (req,res)=>{
         //console.log(req.body + req.params.board);
         //console.log("hello esto es " + db.deleteMessage(req.body.thread_id,req.body.delete_password));
         if(await db.deleteMessage(req.body.thread_id,req.body.delete_password)){
             res.send("success");
        }else res.send("incorrect password");
        //setTimeout(()=>{} ,1000);
        //res.redirect('/b/'+req.params.board);

     });

    
    app.route('/api/replies/:board')
     .all((req,res,next)=>{
         console.log("entro en thread con " + req.method)
         next();
     })
     .post(async(req,res,next)=>{
         await db.newRepost(req.body.text,req.body.delete_password,req.body.thread_id);
         //setTimeout(()=>{} ,500);
         //console.log('/b/'+req.params.board+"/"+req.body.thread_id)
         res.redirect('/b/'+req.params.board+"/"+req.body.thread_id);
     })
     .get(async (req,res)=>{
         let data = await db.findThread(req.query.thread_id);
         res.json(data[0]);
     })
     .put(async (req,res)=>{
         //console.log(req.body.thread_id+" "+req.body.reply_id+" "+req.params.board);
         //console.log(req.body.reply_id);
         await db.reportMessage(req.body.thread_id,req.body.reply_id);
         res.send("reported");
     })
     .delete(async (req,res)=>{
         console.log("deleto to "+req.body.thread_id + "in "+ req.body.reply_id);
         if(await db.deleteMessage(req.body.thread_id,req.body.delete_password,req.body.reply_id)){
             res.send("success");
         }else res.send("incorrect password");
     });
};
