require('dotenv').config();
//import { config } from 'dotenv';
//config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

const repliesSchema = new mongoose.Schema({
    text: { type: String, required: true },
    created_on: { type: Date, default: Date.now },
    reported: {type: Boolean, default: false},
    delete_password: {type: String, required: true},
    thread: mongoose.ObjectId,
})

const threadSchema = new mongoose.Schema({
    text: { type: String, required: true },
    created_on: { type: Date, default: Date.now },
    bumped_on: { type: Date, default: Date.now },
    reported: { type: Boolean, default: false },
    delete_password: { type: String, required: true },
    replies: { type: Array, default: []},
    replycount: {type: Number},
});

const thread = mongoose.model('thread', threadSchema);
const replies = mongoose.model('replies', repliesSchema);

const newPost = async (text,password)=>{
    await bcrypt.hash(password,7, (err,hash)=>{
        thread.create({'text':text,'delete_password':hash});
    });
};

const findGeneral = async()=>{
    let data = await thread.find({}, '-reported -delete_password').sort({'bumped_on':-1}).limit(10);
    for(i in data) {
        let repli = await replies.find({'thread':data[i].id},  '-reported -delete_password -__v').sort({'created_on':-1}).limit(3).exec();
        data[i].replies = repli.reverse();
    }
    return(data);
    };

const findThread = async(id)=>{
    let data = await thread.find({'_id':id}, '-reported -delete_password').exec();
    let repli = await replies.find({'thread':id}, '-reported -delete_password').sort('created_on').exec();
    //console.log(data);
    if (data.length > 0){
        data[0].replies = repli;
    }
    return(data);

}


const newRepost = async (text,password,thread_id)=>{
    bumb = Date.now();
    await bcrypt.hash(password,7, (err,hash)=>{
        replies.create({'text':text,'delete_password':hash,'thread':thread_id, 'created_on':bumb});
    });
    let repli = await replies.find({'thread':thread_id}).exec();
    let repliNum = 0
    console.log("repli " +repli)
    await thread.findOneAndUpdate({'_id':thread_id}, {'bumped_on':bumb, 'replies':repli, 'replycount':repliNum}).exec();
};

const deleteMessage = async(thread_id,pass,reply_id)=>{
    let hash = await thread.findById(thread_id,'delete_password').exec()
    if(reply_id){
        //console.log(pass);
        if(bcrypt.compareSync(pass,hash['delete_password'])){
            await replies.findOneAndUpdate({'_id':reply_id},{'text':"[deleted]"});
            return true;
        }else return false;

    }else{
       if(bcrypt.compareSync(pass,hash['delete_password'])){
            await thread.deleteOne({'_id':thread_id});
            await replies.deleteMany({'thread':thread_id});
            return true;
        }else return false;
     };
};

const reportMessage = async(thread_id,reply_id)=>{
    if(reply_id){
        console.log("reporte repli in "+thread_id+ "hacia: " + reply_id)
        await replies.findOneAndUpdate({'_id':reply_id},{'reported':true});
    }else{
        await thread.findOneAndUpdate({'_id':thread_id},{'reported':true});
    }
}
exports.newPost = newPost;
exports.newRepost = newRepost;
exports.findGeneral = findGeneral;
exports.findThread = findThread;
exports.deleteMessage = deleteMessage;
exports.reportMessage = reportMessage;
