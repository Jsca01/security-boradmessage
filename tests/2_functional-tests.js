const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function(){
    let board = 'general';
    let thread_id;
    let repli_id;

    test('Crear nuevo Post', function(done){
        chai.request(server)
            .post('/api/threads/general')
            .send({text:'hello soy un test',delete_password:'a'})
            .end((err,res)=>{
                if (err) return done(err);
                assert.strictEqual(res.status, 200);
                //assert.isTrue(res.redirect);
                //expect(res).to.redirect;
                //expect(res.body).to.deep.include({text:'hello soy un test'});
                done();
            });
    })

    test('ver board general', function(done){
         chai.request(server)
            .get('/api/threads/general')
            .end((err,res)=>{
                thread_id = res.body[0]._id;
                console.log('thread es: '+ thread_id);
                assert.strictEqual(res.status, 200);
                assert.isAtMost(res.body.length, 10);
                assert.isAtMost(Object.keys(res.body[0].replies).length, 3);
                done();
            });
    });

    test(`Crear nueva respuesta para test`, function(done){
        chai.request(server)
            .post('/api/replies/general')
            .send({text:'hello soy una respuesta para test',delete_password:'a',thread_id})
            .end((err,res)=>{
                if (err) return done(err);
                assert.strictEqual(res.status, 200);
                //assert.isTrue(res.redirect);
                //expect(res).to.redirect;
                //expect(res.body).to.deep.include({text:'hello soy un test'});
                done();
            });
    })

    test('ver respuestas a test', function(done){
         chai.request(server)
            .get('/api/replies/general')
            .query({thread_id})
            .end((err,res)=>{
                repli_id = res.body.replies[0]._id;
                console.log('repli es: '+ repli_id);
                assert.strictEqual(res.status, 200);
                done();
            });
    });

     test('reportar thread', function(done){
        chai.request(server)
            .put('/api/replies/general/')
            .send({thread_id,reply_id:repli_id})
            .end((err,res)=>{
                console.log(res.text);
                assert.strictEqual(res.status, 200);
                assert.equal(res.text,"reported", 'no reporto');
                done();
            });
    });

    test('reportar thread', function(done){
        chai.request(server)
            .put('/api/threads/general/')
            .send({report_id:thread_id})
            .end((err,res)=>{
                console.log(res.text);
                assert.strictEqual(res.status, 200);
                assert.equal(res.text,"reported", 'no reporto');
                done();
            });
    });

    test('probar borrar respuesta con contraseña incorrecta', function(done){
        chai.request(server)
            .delete('/api/replies/general')
            .send({thread_id,delete_password:'incorrect',reply_id:repli_id})
            .end((err,res)=>{
                assert.strictEqual(res.status, 200);
                assert.equal(res.text, 'incorrect password');
                done();
            });
    });

     test('borrar respuesta', function(done){
        chai.request(server)
            .delete('/api/replies/general')
            .send({thread_id,delete_password:'a',reply_id:repli_id})
            .end((err,res)=>{
                assert.strictEqual(res.status, 200);
                assert.equal(res.text, 'success');
                done();
            });
    });


    test('probar borrar thread con contraseña incorrecta', function(done){
        chai.request(server)
            .delete('/api/threads/general')
            .send({thread_id,delete_password:'incorrect'})
            .end((err,res)=>{
                assert.strictEqual(res.status, 200);
                assert.equal(res.text, 'incorrect password');
                done();
            });
    });

    test('borrar thread', function(done){
        chai.request(server)
            .delete('/api/threads/general')
            .send({thread_id,delete_password:'a'})
            .end((err,res)=>{
                assert.strictEqual(res.status, 200);
                assert.equal(res.text, 'success');
                done();
            });
    });

});
